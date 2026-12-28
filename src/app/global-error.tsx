"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return <html lang="en-IN"><body style={{ fontFamily: "system-ui, sans-serif", padding: "3rem 1.5rem" }}><h1>Something went wrong.</h1><p>Call the shop on <a href="tel:+919676867570">96768 67570</a>, or try again.</p><button onClick={reset}>Try again</button></body></html>;
}
