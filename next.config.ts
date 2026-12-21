import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 90 for the car pictures in the configurator, where soft edges show; 75 elsewhere.
    qualities: [75, 90],
    // Pictures uploaded in the admin panel (Vercel Blob).
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com", port: "", search: "" },
    ],
  },
  experimental: {
    // Enables forbidden() and app/forbidden.tsx for users without the admin role.
    authInterrupts: true,
    serverActions: {
      // Room for the new pictures of one save (MAX_FORM_PICTURES_BYTES) plus the text fields,
      // and still under Vercel's 4.5 MB request limit.
      bodySizeLimit: "4mb",
    },
  },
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
