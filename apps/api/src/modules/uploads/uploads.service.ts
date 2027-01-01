import { BadRequestException, Injectable } from '@nestjs/common';
import * as crypto from 'node:crypto';
import sharp from 'sharp';
import { LocalDiskStorageAdapter, type StorageAdapter, type UploadCategory } from './storage.adapter';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_SIGNATURE_BYTES = 512 * 1024; // 512 KB

/**
 * Verifies real binary magic bytes so spoofed .jpg/.png files (e.g. SVG/HTML/EXE) are rejected.
 */
function detectAllowedImageFormat(buf: Buffer): 'jpeg' | 'png' | 'webp' | null {
  if (!buf || buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

@Injectable()
export class UploadsService {
  private readonly storage: StorageAdapter;

  constructor() {
    this.storage = new LocalDiskStorageAdapter(process.env.UPLOADS_DIR || undefined);
  }

  /**
   * Validates magic bytes & size, strips EXIF/GPS metadata, disables multi-frame bombs,
   * resizes, and saves as WebP.
   * Caller must commit DB first, then call deleteOldFile(oldUrl) (or deleteOldFile(newUrl) on DB error).
   */
  async saveImage(
    category: UploadCategory,
    file: Express.Multer.File | undefined,
  ): Promise<string> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Please select an image file to upload.');
    }

    const isSignature = category === 'signatures';
    const maxBytes = isSignature ? MAX_SIGNATURE_BYTES : MAX_PHOTO_BYTES;
    if (file.size > maxBytes || file.buffer.length > maxBytes) {
      throw new BadRequestException(
        isSignature
          ? 'Signature image must be 512 KB or smaller.'
          : 'Profile photo must be 2 MB or smaller.',
      );
    }

    // Explicitly block SVG and non-image MIME hints early
    const mime = (file.mimetype || '').toLowerCase();
    if (mime.includes('svg') || (mime && !['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(mime))) {
      throw new BadRequestException('Only JPG, PNG, or WebP images are allowed.');
    }

    const detected = detectAllowedImageFormat(file.buffer);
    if (!detected) {
      throw new BadRequestException(
        'Invalid image file content. Only real JPG, PNG, or WebP images are accepted.',
      );
    }

    let processed: Buffer;
    try {
      // pages: 1 blocks multi-frame animated WebP decompression bombs; failOn: 'error' rejects corrupt streams
      const pipeline = sharp(file.buffer, {
        failOn: 'error',
        limitInputPixels: 25_000_000,
        pages: 1,
      }).rotate();
      if (isSignature) {
        processed = await pipeline
          .resize(600, 200, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 88, alphaQuality: 90 })
          .toBuffer();
      } else {
        processed = await pipeline
          .resize(400, 400, { fit: 'cover', position: 'attention' })
          .webp({ quality: 84 })
          .toBuffer();
      }
    } catch {
      throw new BadRequestException('Could not process image. Please upload a valid JPG, PNG, or WebP image.');
    }

    const filename = `${crypto.randomUUID()}.webp`;
    return this.storage.put(category, filename, processed);
  }

  async deleteFile(url: string | null | undefined): Promise<void> {
    await this.storage.deleteByUrl(url);
  }

  async readImage(category: string, filename: string) {
    return this.storage.get(category as UploadCategory, filename);
  }
}
