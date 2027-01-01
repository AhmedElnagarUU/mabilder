import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

// Only what cannot break a page. Scripts are not restricted yet: the editor canvas runs the
// customer's page, with its CDN scripts, inside a page of the app.
const basePolicy = "frame-ancestors 'self'; base-uri 'self'; object-src 'none'";

// A customer's page gets its own origin, so a script in it cannot use the signed-in session.
const previewPolicy = `${basePolicy}; sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox`;

const securityHeaders = [
  { key: "Content-Security-Policy", value: basePolicy },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const previewHeaders = [{ key: "Content-Security-Policy", value: previewPolicy }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/preview/:path*", headers: previewHeaders },
      { source: "/api/sites/:siteId/template-preview/:path*", headers: previewHeaders },
      { source: "/api/admin/users/:id/preview/:path*", headers: previewHeaders },
    ];
  },
  serverExternalPackages: ["mongoose", "@langchain/google-genai"],
  experimental: {
    agentFeedback: true,
  },
  reactCompiler: true,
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
