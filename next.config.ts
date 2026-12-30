import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Set API_PROXY_URL when the API is on another domain, so login cookies stay first-party.
  async rewrites() {
    const api = process.env.API_PROXY_URL;
    return api ? [{ source: "/api/v1/:path*", destination: `${api}/api/v1/:path*` }] : [];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
