import { Suspense } from "react";
import { CatalogContent } from "@/features/catalog/parts/CatalogContent";
import { initialCollections } from "@/lib/demo/catalog";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: initialCollections.find((collection) => collection.slug === slug)?.name ?? "Collection" };
}
export default async function Page({ params }: Props) {
  return <Suspense fallback={<p className="site-width content-section">Loading collection…</p>}><CatalogContent collectionSlug={(await params).slug} /></Suspense>;
}

export function generateStaticParams() { return initialCollections.map((entry) => ({ slug: entry.slug })); }
