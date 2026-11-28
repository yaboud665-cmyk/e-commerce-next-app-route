import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components (PPR) is disabled: this app is fully client-driven
  // (Redux + token auth) and the strict prerender validation rejects
  // render-time values used by Redux Toolkit (`Math.random()` in the store
  // setup) with no benefit for a client-rendered storefront.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ecommerce.routemisr.com",
      },
    ],
  },
};

export default nextConfig;
