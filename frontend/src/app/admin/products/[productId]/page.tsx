import { initialProducts } from "@/lib/demo/catalog";
import { ProductsContent } from "@/features/admin-products/parts/ProductsContent";
export default async function Page({ params }: { params: Promise<{ productId: string }> }) {
  return <ProductsContent productId={(await params).productId} />;
}

export function generateStaticParams() { return [{ productId: "new" }, ...initialProducts.map((entry) => ({ productId: entry.id }))]; }
