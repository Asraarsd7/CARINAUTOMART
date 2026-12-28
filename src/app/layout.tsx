import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { env } from "@/lib/env";
import "./globals.css";

const archivo = localFont({ src: "./fonts/archivo.woff2", variable: "--font-archivo", weight: "400 800", display: "swap", declarations: [{ prop: "font-stretch", value: "88% 125%" }], adjustFontFallback: "Arial" });

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "Car In Automart | Car accessories, fitted in Khammam and Hyderabad", template: "%s | Car In Automart" },
  description: "Genuine dash cams, car lighting, head units, covers and tyre care. Free delivery across South India, with fitting and detailing in Khammam and Hyderabad.",
  openGraph: { siteName: "Car In Automart", locale: "en_IN", type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Car In Automart showroom in Khammam" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#16181a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={archivo.variable}><body>{children}</body></html>;
}
