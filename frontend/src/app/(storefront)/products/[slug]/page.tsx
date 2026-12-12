import { ProductDetailsContent } from "@/features/product-details/parts/ProductDetailsContent";
import { initialProducts } from "@/lib/demo/catalog";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: initialProducts.find((product) => product.slug === slug)?.name ?? "Product" };
}
export default async function Page({ params }: Props) { return <ProductDetailsContent slug={(await params).slug} />; }

export function generateStaticParams() { return initialProducts.map((entry) => ({ slug: entry.slug })); }
