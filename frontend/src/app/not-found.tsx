import Link from "next/link";
export default function NotFound() {
  return <main className="site-width content-section"><header className="page-title"><h1 className="display">Page not found</h1><p>The page you requested is unavailable.</p></header><Link href="/" className="action">Back to VOICEWEAR</Link></main>;
}
