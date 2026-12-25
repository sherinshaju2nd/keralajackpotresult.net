import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  /** Pages that moved to the addresses in the content briefs. Permanent, so rankings follow. */
  async redirects() {
    return [
      { source: "/about", destination: "/about-us", permanent: true },
      { source: "/contact", destination: "/contact-us", permanent: true },
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/christmas-new-year-bumper-jackpot-result", destination: "/christmas-new-year-bumper-result", permanent: true },
      {
        source: "/christmas-new-year-bumper-jackpot-result/:path+",
        destination: "/christmas-new-year-bumper-result/:path+",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/ocr/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Pictures keep their address when they are replaced, so browsers check again after a month.
      ...["/hero/:file*", "/art/:file*", "/blog/:file(.+\\.(?:webp|jpg))", "/:file(logo.*|icon-.*)"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }],
      })),
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
