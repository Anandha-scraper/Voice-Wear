import { Suspense } from "react";
import { CatalogContent } from "@/features/catalog/parts/CatalogContent";
export const metadata = { title: "Shop" };
export default function Page() { return <Suspense fallback={<p className="site-width content-section">Loading shop…</p>}><CatalogContent /></Suspense>; }
