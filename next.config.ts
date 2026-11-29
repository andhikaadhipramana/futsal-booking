import type { NextConfig } from "next";

// A runtime check is too late for an environment value inlined into client JavaScript.
if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim().startsWith("sb_secret_")) {
  throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY harus berisi Supabase publishable key, bukan secret key.");
}

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/beranda", destination: "/", permanent: true }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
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
