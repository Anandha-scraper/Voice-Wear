import { Suspense } from "react";
import { Detail } from "./Detail";

export const metadata = { title: "Product details" };

export default function Page() {
  return <Suspense fallback={<p className="site-width content-section">Loading details…</p>}><Detail /></Suspense>;
}
