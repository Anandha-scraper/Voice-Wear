"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="site-width content-section"><header className="page-title"><h1 className="display">Something went wrong</h1></header>
    <div className="button-row"><button type="button" className="action" onClick={reset}>Try again</button><Link className="text-button" href="/">Go home</Link></div>
  </section>;
}
