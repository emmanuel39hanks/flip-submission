import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: [
    '@snazzah/davey',
    'libsodium-wrappers',
    'tweetnacl',
    'sodium-native',
    'zlib-sync',
    'discord.js',
    'ffmpeg-static',
    'prism-media'
  ],

  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
