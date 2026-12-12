"use client";

import { collectionHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { useState, type FormEvent } from "react";
import { sizes } from "@/lib/demo/catalog";
import { useDemo } from "@/lib/demo/store";
import { ActionLink, BackLink, Empty, Overlay, PageTitle, ProductCard } from "@/features/storefront/ui";
import { searchProducts } from "@/features/storefront/search";

export function CatalogContent({ collectionSlug, searchPage = false }: { collectionSlug?: string; searchPage?: boolean }) {
  const data = useDemo();
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const collection = data.collections.find((entry) => entry.slug === collectionSlug);
  const category = params.get("category") ?? "";
  const drop = params.get("collection") ?? "";
  const colour = params.get("colour") ?? "";
  const size = params.get("size") ?? "";
  const sort = params.get("sort") ?? "featured";
  const query = params.get("q") ?? "";
  const options = [...new Set(data.products.filter((entry) => entry.active).flatMap((product) => product.variants.map((entry) => entry.colour)))].sort();
  const filters = [category, drop, colour, size].filter(Boolean).length;
  const products = searchProducts(data, query).filter((product) =>
    (!category || product.categoryId === category) &&
    (!drop || product.collectionId === drop) &&
    (!collection || product.collectionId === collection.id) &&
    (!(colour || size) || product.variants.some((variant) =>
      (!colour || colour === variant.colour) && (!size || size === variant.size) && variant.stock > 0)),
  );
  if (sort === "price-low") products.sort((a, b) => a.price - b.price);
  if (sort === "price-high") products.sort((a, b) => b.price - a.price);
  if (sort === "name") products.sort((a, b) => a.name.localeCompare(b.name));

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
  }
  function clear() { router.replace(query ? `${pathname}?q=${encodeURIComponent(query)}` : pathname, { scroll: false }); }
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setParam("q", String(new FormData(event.currentTarget).get("query") ?? "").trim());
  }

  if (collectionSlug && !collection) return <div className="site-width content-section"><Empty title="Collection unavailable"><ActionLink href="/collections">View collections</ActionLink></Empty></div>;

  return <>
    {collection && <section className="collection-hero">
      <Image src={collection.image} alt="" fill sizes="100vw" priority />
      <div className="site-width collection-hero-inner"><p className="eyebrow">{collection.drop}</p><h1 className="display">{collection.name}</h1><p>{collection.description}</p></div>
    </section>}
    <section className="site-width content-section">
      {collection && <BackLink href="/collections">All collections</BackLink>}
      {!collection && <PageTitle title={searchPage ? "Search" : "Shop"}>{!searchPage && <p>Oversized tees. Heavyweight cotton. Find your fit.</p>}</PageTitle>}
      {searchPage && <form className="search-form catalog-search" onSubmit={submitSearch} key={query}>
        <label htmlFor="catalog-q" className="sr-only">Search products</label><input type="search" id="catalog-q" name="query" placeholder="Search products" defaultValue={query} />
        <button className="icon-button" type="submit" aria-label="Search products"><Search size={22} aria-hidden /></button>
      </form>}
      {!collection && !searchPage && <nav className="category-tabs" aria-label="Shop categories">
        <button type="button" aria-pressed={!category} onClick={() => setParam("category", "")}>All tees</button>
        {data.categories.map((entry) => <button key={entry.id} type="button" aria-pressed={category === entry.id} onClick={() => setParam("category", entry.id)}>{entry.name}</button>)}
        <Link href="/collections">Collections <ArrowRight aria-hidden size={15} /></Link>
      </nav>}
      <div className="catalog-toolbar">
        <button type="button" className="filter-button" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={17} aria-hidden /> Filters {filters > 0 && <span>({filters})</span>}</button>
        <p role="status">{products.length} {products.length === 1 ? "product" : "products"}{query && ` for “${query}”`}</p>
        <label className="sort-control"><span>Sort by</span><select aria-label="Sort products" value={sort} onChange={(event) => setParam("sort", event.target.value)}>
          <option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option>
        </select></label>
      </div>
      {filters > 0 && <div className="active-filters">
        {category && <button onClick={() => setParam("category", "")}>{data.categories.find((entry) => entry.id === category)?.name ?? category} ×</button>}
        {drop && <button onClick={() => setParam("collection", "")}>{data.collections.find((entry) => entry.id === drop)?.name ?? drop} ×</button>}
        {colour && <button onClick={() => setParam("colour", "")}>{colour} ×</button>}
        {size && <button onClick={() => setParam("size", "")}>{size} ×</button>}
        <button onClick={clear}>Clear filters</button>
      </div>}
      {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> :
        <Empty title="No products match"><p>Try a different search or remove a filter.</p>{filters > 0 && <button className="action" onClick={clear}>Clear filters</button>}</Empty>}
    </section>
    <Overlay title="Filters" open={filtersOpen} onClose={() => setFiltersOpen(false)}>
      <div className="filter-fields">
        <label>Category<select value={category} onChange={(event) => setParam("category", event.target.value)}><option value="">All categories</option>{data.categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
        {!collection && <label>Collection<select value={drop} onChange={(event) => setParam("collection", event.target.value)}><option value="">All collections</option>{data.collections.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>}
        <label>Colour<select value={colour} onChange={(event) => setParam("colour", event.target.value)}><option value="">All colours</option>{options.map((entry) => <option key={entry}>{entry}</option>)}</select></label>
        <label>Size<select value={size} onChange={(event) => setParam("size", event.target.value)}><option value="">All sizes</option>{sizes.map((entry) => <option key={entry}>{entry}</option>)}</select></label>
        <button className="action" type="button" onClick={() => setFiltersOpen(false)}>Show {products.length} {products.length === 1 ? "product" : "products"}<ArrowRight aria-hidden size={17} /></button>
        {filters > 0 && <button type="button" className="text-button" onClick={clear}>Clear filters</button>}
      </div>
    </Overlay>
  </>;
}

export function CollectionsContent() {
  const { collections } = useDemo();

  return <div className="site-width content-section">
    <PageTitle title="Collections"><p>Campaigns and capsules from VOICEWEAR.</p></PageTitle>
    <div className="collection-grid">{collections.map((collection) => <article key={collection.id}>
      <Link href={collectionHref(collection.slug)} className="collection-card-photo"><Image src={collection.image} alt={`${collection.name} streetwear campaign`} fill sizes="(max-width: 700px) 100vw, 50vw" /></Link>
      <div className="collection-card-copy"><p className="eyebrow">{collection.drop}</p><h2 className="display">{collection.name}</h2><p>{collection.description}</p>
        <ActionLink href={collectionHref(collection.slug)}>Explore collection</ActionLink></div>
    </article>)}</div>
  </div>;
}

export function WishlistContent() {
  const data = useDemo();
  const products = data.wishlist.flatMap((id) => data.products.filter((entry) => entry.id === id && entry.active));
  return <div className="site-width content-section"><PageTitle title="Wishlist" />
    {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> :
      <Empty title="Your wishlist is empty"><p>Tap a heart to save a tee for later.</p><ActionLink href="/products">Browse tees</ActionLink></Empty>}
  </div>;
}
