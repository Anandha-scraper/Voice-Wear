"use client";

import { useSearchParams } from "next/navigation";
import { ProductsContent } from "@/features/admin-products/parts/ProductsContent";

export function Detail() {
  const productId = useSearchParams().get("id");
  if (!productId) return <p className="site-width content-section">Product details unavailable.</p>;
  return <ProductsContent productId={productId} />;
}
