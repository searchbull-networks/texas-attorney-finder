import type { NextConfig } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://texasattorneyfinder.com";

/**
 * Next.js configuration for Texas Attorney Finder.
 *
 * Note: generateStaticParams for /listing/[slug], /city/[slug], and
 * /category/[slug] live in each page file — not here.
 * Run `next build` to pre-render slugs fetched from Supabase at build time.
 */
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "maps.googleapis.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "streetviewpixels-pa.googleapis.com" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
      { protocol: "https", hostname: "**.ggpht.com" },
    ],
    // Attorney featured images come from many external domains
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "true",
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // Public pages — allow indexing
        source: "/((?!admin).*)",
        headers: [{ key: "X-Robots-Tag", value: "index, follow" }],
      },
      {
        // Admin — no indexing
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=3600",
          },
        ],
      },
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=3600",
          },
        ],
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/:key.txt",
        destination: "/api/indexnow/keyfile?key=:key",
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.texasattorneyfinder.com" }],
        destination: `${siteUrl}/:path*`,
        permanent: true,
      },
    ];
  },

  // Uncomment for static ZIP export (disables API routes & SSR — see README)
  // output: "export",
};

export default nextConfig;
