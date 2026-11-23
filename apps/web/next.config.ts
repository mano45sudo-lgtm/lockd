import type { NextConfig } from "next";

// The product (dashboard, quotes, client links, reviewer) lives on the `product` branch.
// On main, every old product URL goes back to the waitlist.
const PRODUCT_PATHS = ["/app", "/jobs", "/quotes", "/q", "/review", "/signin", "/demo", "/api/files", "/api/invoices", "/api/quotes", "/api/push", "/api/cron"];

const nextConfig: NextConfig = {
  // No Next.js developer badge in the corner.
  devIndicators: false,
  async redirects() {
    return PRODUCT_PATHS.flatMap((p) => [
      { source: p, destination: "/", permanent: false },
      { source: `${p}/:path*`, destination: "/", permanent: false },
    ]);
  },
};

export default nextConfig;
