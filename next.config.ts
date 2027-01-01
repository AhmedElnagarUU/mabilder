import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

const nextConfig: NextConfig = {
  // Set by the Dockerfile: a small server without node_modules. "next start" needs the normal output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  serverExternalPackages: ["mongoose"],
  // Smaller sizes of the photos in our own bucket: storefront/components/photo.tsx uses these widths.
  images: {
    localPatterns: [{ pathname: "/api/photos/**", search: "" }],
    imageSizes: [256],
    deviceSizes: [640, 1080],
    minimumCacheTTL: 31 * 24 * 60 * 60,
    maximumDiskCacheSize: 500_000_000,
    maximumResponseBody: 10_000_000,
  },
  experimental: {
    agentFeedback: true,
    // A larger photo is sent as it is, so that it cannot fill the memory.
    imgOptMaxInputPixels: 50_000_000,
  },
  reactCompiler: true,
  // The consent page must not load inside another site's frame.
  async headers() {
    const noFrame = [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "X-Frame-Options", value: "DENY" },
    ];

    const everywhere = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
    ];

    return [
      { source: "/:path*", headers: everywhere },
      { source: "/connect", headers: noFrame },
      { source: "/:locale/connect", headers: noFrame },
    ];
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

export default withNextIntl(nextConfig);
