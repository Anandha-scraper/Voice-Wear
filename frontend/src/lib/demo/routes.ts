import { initialCollections, initialProducts } from "./catalog";
import { initialOrders } from "./orders";

const productSlugs = new Set(initialProducts.map(({ slug }) => slug));
const collectionSlugs = new Set(initialCollections.map(({ slug }) => slug));
const productIds = new Set(initialProducts.map(({ id }) => id));
const orderIds = new Set(initialOrders.map(({ id }) => id));

function detailHref(base: string, value: string, known: Set<string>, key = "id") {
  const encoded = encodeURIComponent(value);
  return known.has(value) ? `${base}/${encoded}` : `${base}/detail/?${key}=${encoded}`;
}

export const productHref = (slug: string) => detailHref("/products", slug, productSlugs, "slug");
export const collectionHref = (slug: string) => detailHref("/collections", slug, collectionSlugs, "slug");
export const adminProductHref = (id: string) => detailHref("/admin/products", id, productIds);
export const adminOrderHref = (id: string) => detailHref("/admin/orders", id, orderIds);
export const accountOrderHref = (id: string) => detailHref("/account/orders", id, orderIds);
