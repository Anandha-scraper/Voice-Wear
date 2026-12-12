import type { Product } from "@/lib/demo/catalog";
import type { DemoState } from "@/lib/demo/store";

export function searchProducts(data: DemoState, keyword: string): Product[] {
  const terms = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return data.products.filter((product) => {
    if (!product.active) return false;
    if (!terms.length) return true;
    const category = data.categories.find((entry) => entry.id === product.categoryId)?.name;
    const collection = data.collections.find((entry) => entry.id === product.collectionId)?.name;
    const haystack = [product.name, product.description, category, collection, ...Object.keys(product.images)].join(" ").toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
