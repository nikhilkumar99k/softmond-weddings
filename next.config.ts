import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hosted on Vercel: every page is still built ahead of time (fast, static), and one small
  // server route (src/app/api/order) emails each order from the business Gmail.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
