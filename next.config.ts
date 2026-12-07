import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // fully static site (free hosting on Cloudflare Pages): `npm run build` writes everything to /out
  output: "export",
  // every page becomes folder/index.html, which any static host serves (Cloudflare Pages, GitHub Pages…)
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
