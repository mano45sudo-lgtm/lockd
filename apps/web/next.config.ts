import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@lockd/shared"],
  serverExternalPackages: ["sharp", "ffmpeg-static", "mammoth"],
  experimental: {
    // Deliveries are uploaded through a server action (50 MB per file, a few files per delivery).
    serverActions: { bodySizeLimit: "150mb" },
  },
};

export default nextConfig;
