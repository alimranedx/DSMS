import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export type UploadCategory = 'avatars' | 'students' | 'pickups' | 'signatures';

export const ALLOWED_UPLOAD_CATEGORIES: ReadonlySet<string> = new Set<UploadCategory>([
  'avatars',
  'students',
  'pickups',
  'signatures',
]);

export interface StorageAdapter {
  put(category: UploadCategory, filename: string, data: Buffer): Promise<string>;
  get(category: UploadCategory, filename: string): Promise<{ data: Buffer; contentType: string } | null>;
  deleteByUrl(photoUrl: string | null | undefined): Promise<void>;
}

const SAFE_FILENAME_RE = /^[a-f0-9-]{16,64}\.webp$/i;

/**
 * Local disk storage adapter (writes under <workspace_root>/uploads/<category>/<uuid>.webp).
 * Swap with an S3/R2 adapter in production by replacing the provider in UploadsModule.
 */
export class LocalDiskStorageAdapter implements StorageAdapter {
  private readonly baseDir: string;

  constructor(customBaseDir?: string) {
    this.baseDir = customBaseDir || path.resolve(process.cwd(), '..', '..', 'uploads');
  }

  private resolveSafePath(category: string, filename: string): string | null {
    if (!ALLOWED_UPLOAD_CATEGORIES.has(category) || !SAFE_FILENAME_RE.test(filename)) {
      return null;
    }
    const targetDir = path.resolve(this.baseDir, category);
    const fullPath = path.resolve(targetDir, filename);
    if (!fullPath.startsWith(targetDir + path.sep)) {
      return null;
    }
    return fullPath;
  }

  async put(category: UploadCategory, filename: string, data: Buffer): Promise<string> {
    const fullPath = this.resolveSafePath(category, filename);
    if (!fullPath) {
      throw new Error('Invalid upload target path');
    }
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, data);
    // Relative API path served through authenticated UploadsController
    return `/uploads/${category}/${filename}`;
  }

  async get(
    category: UploadCategory,
    filename: string,
  ): Promise<{ data: Buffer; contentType: string } | null> {
    const fullPath = this.resolveSafePath(category, filename);
    if (!fullPath) return null;
    try {
      // Refuse symlinks as defense-in-depth against local filesystem attacks
      const stat = await fs.lstat(fullPath);
      if (!stat.isFile() || stat.isSymbolicLink()) return null;
      const data = await fs.readFile(fullPath);
      return { data, contentType: 'image/webp' };
    } catch {
      return null;
    }
  }

  async deleteByUrl(photoUrl: string | null | undefined): Promise<void> {
    if (!photoUrl || !photoUrl.startsWith('/uploads/')) return;
    const parts = photoUrl.replace(/^\/uploads\//, '').split('/');
    if (parts.length !== 2) return;
    const [category, filename] = parts;
    const fullPath = this.resolveSafePath(category, filename);
    if (!fullPath) return;
    try {
      await fs.unlink(fullPath);
    } catch {
      // Ignore missing old files during replacement
    }
  }
}
