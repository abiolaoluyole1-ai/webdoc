import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // fonts for the share-card (Open Graph) images
  outputFileTracingIncludes: { "/**": ["./assets/og/**"] },
};

export default nextConfig;
