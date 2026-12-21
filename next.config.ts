import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Vercel already sends HSTS. These stop other sites from framing the pages and
  // browsers from guessing file types.
  // shortcut: no full Content-Security-Policy yet; add one (with nonces) if the site loads third-party scripts.
  headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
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
