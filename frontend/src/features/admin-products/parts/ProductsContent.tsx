"use client";

import { adminProductHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminLink, AdminSearch, AdminTable, AdminTitle, Status, includesTerm } from "@/features/admin/ui";
import { colours, image, initialProducts, productImages, sizes, slugify, type Product, type ProductImages, type Variant } from "@/lib/demo/catalog";
import { updateDemo, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

const photoOptions = initialProducts.flatMap((product) =>
  Object.entries(product.images).map(([colour, [front, back]]) => ({ label: `${product.name} / ${colour}`, front, back })));

export function ProductsContent({ productId }: { productId?: string }) {
  const data = useDemo();
  const [query, setQuery] = useState("");
  const [visibility, setVisibility] = useState("");
  if (productId) {
    const product = data.products.find((entry) => entry.id === productId);
    if (productId !== "new" && !product) return <AdminTitle title="Product unavailable"><AdminLink href="/admin/products">Products</AdminLink></AdminTitle>;
    return <ProductEditor key={productId} product={product} />;
  }
  const products = data.products.filter((entry) => includesTerm(query, entry.name, entry.slug) && (!visibility || entry.active === (visibility === "live")));
  return <>
    <AdminTitle title="Products" subtitle="Manage the catalog and clothing variants."><AdminLink href="/admin/products/new">Add product</AdminLink></AdminTitle>
    <section className="admin-panel">
      <div className="admin-controls"><AdminSearch value={query} onChange={setQuery} label="Search products" /><select aria-label="Product visibility" value={visibility} onChange={(event) => setVisibility(event.target.value)}><option value="">All statuses</option><option value="live">Live</option><option value="draft">Draft</option></select></div>
      <AdminTable headers={["Product", "Collection", "Price", "Variants", "Status"]} empty={!products.length}>
        {products.map((entry) => <tr key={entry.id}>
          <td><Link href={adminProductHref(entry.id)} className="admin-product-link"><Image src={productImages(entry)[0]} alt="" width={45} height={43} />{entry.name}</Link></td>
          <td>{data.collections.find((collection) => collection.id === entry.collectionId)?.name ?? "—"}</td><td>{formatMoney(entry.price)}</td><td>{entry.variants.length}</td><td><Status value={entry.active ? "Live" : "Draft"} /></td>
        </tr>)}
      </AdminTable>
    </section>
  </>;
}

function ProductEditor({ product }: { product?: Product }) {
  const { collections, categories } = useDemo();
  const router = useRouter();
  const [variants, setVariants] = useState<Variant[]>(product?.variants ?? []);
  const [editedStock, setEditedStock] = useState<Set<string>>(new Set());
  const [photos, setPhotos] = useState<ProductImages>(product?.images ?? {});
  const [colour, setColour] = useState("Black");
  const [size, setSize] = useState("M");
  const [variantStock, setVariantStock] = useState("10");
  const [notice, setNotice] = useState("");
  const palette = [...new Set(variants.map((variant) => variant.colour))];
  const liveStock = new Map(product?.variants.map((variant) => [variant.id, variant.stock]));

  function addVariant() {
    if (variants.some((variant) => variant.colour === colour && variant.size === size)) { setNotice("This colour and size already exists."); return; }
    const stock = Number(variantStock);
    if (!variantStock || !Number.isSafeInteger(stock) || stock < 0 || stock > 9999) { setNotice("Enter whole units between 0 and 9,999."); return; }
    setVariants([...variants, { id: crypto.randomUUID(), colour, size, stock }]);
    setNotice("");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    const name = value("name");
    const slug = product?.slug || slugify(name);
    const active = value("status") === "live";
    const price = Math.round(Number(value("price")) * 100);
    if (!name || !slug || !value("description") || price <= 0 || !Number.isSafeInteger(price)) { setNotice("Enter a product name, description, and valid price."); return; }
    if (active && !variants.length) { setNotice("Add a variant before publishing."); return; }
    if (variants.some((variant) => !Number.isSafeInteger(variant.stock) || variant.stock < 0 || variant.stock > 9999)) { setNotice("Variant stock must be a whole number between 0 and 9,999."); return; }

    let error = "";
    const id = product?.id ?? crypto.randomUUID();
    let savedVariants = variants;
    updateDemo((data) => {
      if (data.products.some((entry) => entry.id !== id && entry.slug === slug)) { error = "A product already uses this name and URL."; return data; }
      const current = data.products.find((entry) => entry.id === id);
      if (current?.variants.some((entry) => data.bag.some((line) => line.variantId === entry.id) && !variants.some((variant) => variant.id === entry.id))) {
        error = "A variant you removed is currently in the demo bag. Remove it from the bag first.";
        return data;
      }
      const images = Object.fromEntries(palette.map((entry) => [entry, photos[entry] ?? [image("custom"), image("custom")]])) as ProductImages;
      const next: Product = {
        id, slug, name, description: value("description"), categoryId: value("category"), collectionId: value("collection"),
        price, active, images, variants: variants.map((variant) => {
          const latest = current?.variants.find((entry) => entry.id === variant.id);
          return latest && !editedStock.has(variant.id) ? { ...variant, stock: latest.stock } : variant;
        }),
      };
      savedVariants = next.variants;
      const products = current ? data.products.map((entry) => entry.id === id ? next : entry) : [...data.products, next];
      const collections = data.collections.map((entry) => entry.id !== next.collectionId && entry.featuredIds.includes(id)
        ? { ...entry, featuredIds: entry.featuredIds.filter((featuredId) => featuredId !== id) } : entry);
      return { ...data, products, collections };
    });
    setNotice(error || "Product saved.");
    if (!error) { setVariants(savedVariants); setEditedStock(new Set()); }
    if (!error && !product) router.replace(adminProductHref(id));
  }

  return <>
    <AdminTitle title={product?.name ?? "Add product"} subtitle="Manage listing details, imagery, and variants."><AdminLink href="/admin/products">All products</AdminLink></AdminTitle>
    <form onSubmit={save} className="admin-editor">
      <section className="admin-panel admin-form"><h2>Product details</h2><div className="fields-grid">
        <label>Name<input name="name" required defaultValue={product?.name} maxLength={80} /></label>
        <label>Price (₹)<input name="price" type="number" min="1" max="1000000" step=".01" required defaultValue={product && product.price / 100} /></label>
        <label>Category<select name="category" defaultValue={product?.categoryId} required><option value="">Select category</option>{categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
        <label>Collection<select name="collection" defaultValue={product?.collectionId} required><option value="">Select collection</option>{collections.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
        <label className="wide-field">Description<textarea name="description" required rows={3} maxLength={700} defaultValue={product?.description} /></label>
        <label>Status<select name="status" defaultValue={product?.active ? "live" : "draft"}><option value="draft">Draft</option><option value="live">Live</option></select></label>
      </div></section>
      <section className="admin-panel admin-form"><h2>Variants</h2>
        <div className="admin-variant-create">
          <label>Colour<select value={colour} onChange={(event) => setColour(event.target.value)}>{Object.keys(colours).map((entry) => <option key={entry}>{entry}</option>)}</select></label>
          <label>Size<select value={size} onChange={(event) => setSize(event.target.value)}>{sizes.map((entry) => <option key={entry}>{entry}</option>)}</select></label>
          <label>Initial stock<input type="number" min="0" max="9999" value={variantStock} onChange={(event) => setVariantStock(event.target.value)} /></label>
          <button type="button" className="admin-action secondary" onClick={addVariant}>Add variant</button>
        </div>
        <AdminTable headers={["Colour", "Size", "In stock", "Action"]} empty={!variants.length}>
          {variants.map((entry) => <tr key={entry.id}><td>{entry.colour}</td><td>{entry.size}</td><td>
            <input type="number" aria-label={`${entry.colour} ${entry.size} stock`} min="0" max="9999"
              value={Number.isNaN(entry.stock) ? "" : editedStock.has(entry.id) ? entry.stock : liveStock.get(entry.id) ?? entry.stock}
              onChange={(event) => {
                const stock = event.target.valueAsNumber;
                setEditedStock(new Set([...editedStock, entry.id]));
                setVariants(variants.map((variant) => variant.id === entry.id ? { ...variant, stock } : variant));
              }} />
          </td><td><button type="button" className="text-button" onClick={() => setVariants(variants.filter((variant) => variant.id !== entry.id))}>Remove</button></td></tr>)}
        </AdminTable>
      </section>
      {palette.length > 0 && <section className="admin-panel admin-form"><h2>Product images</h2><div className="fields-grid">
        {palette.map((entry) => <label key={entry}>{entry} gallery<select value={photos[entry]?.[0] ?? ""}
          onChange={(event) => {
            const option = photoOptions.find((photo) => photo.front === event.target.value);
            setPhotos({ ...photos, [entry]: option ? [option.front, option.back] : [image("custom"), image("custom")] });
          }}><option value="">Black tee studio image</option>{photoOptions.map((photo) => <option key={photo.front} value={photo.front}>{photo.label}</option>)}</select></label>)}
      </div></section>}
      <div className="button-row"><button className="admin-action" type="submit">Save product</button>{notice && <p role="status">{notice}</p>}</div>
    </form>
  </>;
}
