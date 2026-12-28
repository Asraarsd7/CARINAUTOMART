import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-signal focus:px-4 focus:py-3 focus:font-semibold">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} className="focus:outline-none">{children}</main>
      <Footer />
    </>
  );
}
