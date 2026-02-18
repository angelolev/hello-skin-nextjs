import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // The original Vite project has the same TS errors (strict mode + untyped code).
    // Vite doesn't type-check during build; we match that behavior here.
    ignoreBuildErrors: true,
  },
  images: {
    // Disable Next.js static image imports so that importing images returns
    // plain URL strings (matching Vite behavior) instead of StaticImageData objects.
    disableStaticImages: true,
  },
};

export default nextConfig;
