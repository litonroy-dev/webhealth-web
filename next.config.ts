import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Set API_PROXY_URL when the API is on another domain, so login cookies stay first-party.
  async rewrites() {
    const api = process.env.API_PROXY_URL?.replace(/(\/api\/v1)?\/*$/, ""); // tolerate a pasted suffix
    return api ? [{ source: "/api/v1/:path*", destination: `${api}/api/v1/:path*` }] : [];
  },
  // With the proxy on, the browser calls this site's own /api/v1.
  env: { NEXT_PUBLIC_USE_API_PROXY: process.env.API_PROXY_URL ? "1" : "" },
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
