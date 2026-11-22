import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@lockd/shared"],
  serverExternalPackages: ["sharp"],
  experimental: {
    // Deliveries are uploaded through a server action (25 MB per file, a few files per delivery).
    serverActions: { bodySizeLimit: "100mb" },
  },
};

export default nextConfig;
