import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self'  'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.ingest.sentry.io https://fonts.googleapis.com; frame-ancestors 'none'",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["ioredis", "pg"],
  // The only next/image is the 2FA QR code, a data: URL that is never optimized. Keeping the
  // optimizer endpoint (/_next/image) off removes a frequent source of security advisories.
  images: { unoptimized: true },
  typescript: {
    // The reconstructed code is untyped JavaScript in .ts/.tsx files; see RECONSTRUCTION.md.
    ignoreBuildErrors: true,
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
