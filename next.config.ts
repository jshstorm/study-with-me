import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Match storage.ts MAX_BYTES (5MB) plus form/multipart overhead.
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
