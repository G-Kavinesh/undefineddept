import type { NextConfig } from "next";

// Built as a full Next.js app on Vercel (not a static export) so server routes such as
// /api/subscribers can run.
const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },

  // The site moved from colomboclothing.com. Every old address, path and query
  // included, goes permanently to the same page on the new domain, so search
  // rankings and shared links carry over. Keep this for at least a year.
  async redirects() {
    return ["colomboclothing.com", "www.colomboclothing.com"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://www.undefineddept.com/:path*",
      permanent: true,
    }));
  },
};

export default nextConfig;
