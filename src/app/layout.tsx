import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { env } from "@/lib/env";
import "./globals.css";

const gothic = localFont({ src: "./fonts/special-gothic.woff2", variable: "--font-gothic", weight: "400 700", display: "swap", adjustFontFallback: "Arial" });
const besley = localFont({ src: "./fonts/besley.woff2", variable: "--font-besley", weight: "400 900", display: "swap", adjustFontFallback: "Times New Roman" });
/** Neither main file carries the rupee sign, so it has its own (1 KB). */
const rupee = localFont({ src: "./fonts/special-gothic-rupee.woff2", variable: "--font-rupee", weight: "400 700", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "Car In Automart | Car accessories, fitted in Khammam and Hyderabad", template: "%s | Car In Automart" },
  description: "Genuine dash cams, car lighting, head units, covers and tyre care. Free delivery across South India, with fitting and detailing in Khammam and Hyderabad.",
  openGraph: { siteName: "Car In Automart", locale: "en_IN", type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Car In Automart showroom in Khammam" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#1e2123", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${gothic.variable} ${besley.variable} ${rupee.variable}`}><body>{children}</body></html>;
}
