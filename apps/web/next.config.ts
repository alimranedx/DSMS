import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@ais/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
