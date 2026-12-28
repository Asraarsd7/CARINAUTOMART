import type { NextConfig } from "next";
import catalogue from "./src/data/catalogue.json";

const csp = [
  "default-src 'self'",
  // Next.js streams inline scripts; Razorpay's checkout is the only outside script.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://checkout.razorpay.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.razorpay.com",
  "font-src 'self'",
  "connect-src 'self' https://*.razorpay.com",
  "frame-src https://api.razorpay.com https://checkout.razorpay.com",
  "object-src 'none'", "base-uri 'self'", "form-action 'self' https://api.razorpay.com", "frame-ancestors 'none'",
].join("; ");

/** Addresses on the previous site, so old links and search results keep working. */
const moved: [string, string][] = [
  ["/dash-cams", "/category/dash-cams"], ["/lighting", "/category/lighting"], ["/covers", "/category/car-covers"], ["/window-film", "/category/window-film"],
  ["/comfort", "/category/seat-comfort"], ["/tyre-care", "/category/tyre-care"], ["/infotainment", "/category/infotainment"], ["/accessories", "/category/accessories"],
  ["/detailing", "/services"], ["/stores", "/contact"], ["/blog", "/guides"], ["/blog/choosing-a-car-cover", "/guides/choosing-a-car-cover"],
  ["/shipping", "/policies/shipping"], ["/returns-policy", "/policies/returns"], ["/terms", "/policies/terms"], ["/privacy", "/policies/privacy"],
  ["/order", "/track-order"], ["/account", "/track-order"],
];

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [420, 640, 828, 1080, 1440, 1920],
    imageSizes: [96, 160, 240, 320],
    qualities: [75],
    minimumCacheTTL: 2678400,
    localPatterns: [{ pathname: "/media/**" }, { pathname: "/api/media/**" }],
  },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ] },
      { source: "/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
  async redirects() {
    const renamed = (catalogue.products as { slug: string; legacySlug?: string }[]).filter((p) => p.legacySlug);
    return [
      ...moved.map(([source, destination]) => ({ source, destination, permanent: true })),
      ...renamed.map((p) => ({ source: `/shop/${p.legacySlug}`, destination: `/shop/${p.slug}`, permanent: true })),
    ];
  },
};
export default config;
