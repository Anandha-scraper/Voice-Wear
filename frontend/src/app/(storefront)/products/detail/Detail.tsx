"use client";

import { useSearchParams } from "next/navigation";
import { ProductDetailsContent } from "@/features/product-details/parts/ProductDetailsContent";

export function Detail() {
  const slug = useSearchParams().get("slug");
  if (!slug) return <p className="site-width content-section">Product unavailable.</p>;
  return <ProductDetailsContent slug={slug} />;
}
