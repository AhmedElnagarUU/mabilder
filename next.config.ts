import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["mongoose"],
  experimental: {
    agentFeedback: true,
  },
  reactCompiler: true,
  // The consent page must not load inside another site's frame.
  async headers() {
    const noFrame = [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "X-Frame-Options", value: "DENY" },
    ];

    return [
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
