"use client";

import { useSearchParams } from "next/navigation";
import { CatalogContent } from "@/features/catalog/parts/CatalogContent";

export function Detail() {
  const collectionSlug = useSearchParams().get("slug");
  if (!collectionSlug) return <p className="site-width content-section">Collection unavailable.</p>;
  return <CatalogContent collectionSlug={collectionSlug} />;
}
