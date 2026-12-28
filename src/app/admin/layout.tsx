import type { Metadata } from "next";
export const metadata: Metadata = { title: { default: "Shop admin", template: "%s | Shop admin" }, robots: { index: false, follow: false } };
export default function AdminRoot({ children }: { children: React.ReactNode }) { return children; }
