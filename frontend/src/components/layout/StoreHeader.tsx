"use client";

import { productHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { BagContents } from "@/features/cart/parts/CartContent";
import { ActionLink, Overlay } from "@/features/storefront/ui";
import { searchProducts } from "@/features/storefront/search";
import { productImages } from "@/lib/demo/catalog";
import { useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

const links = [["/products", "Shop"], ["/customise", "Customize"], ["/our-story", "Our Story"]];
type Panel = "menu" | "search" | "bag";
const StoreUI = createContext<(panel: Panel) => void>(() => undefined);
export const useStoreUI = () => useContext(StoreUI);

export function StoreChrome({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const pathname = usePathname();
  const [panelPath, setPanelPath] = useState(pathname);
  const shown = panelPath === pathname ? panel : null;

  function open(next: Panel) {
    setPanelPath(pathname);
    setPanel(next);
  }
  function close() { setPanel(null); }

  return <StoreUI.Provider value={open}>
    <StoreHeader onOpen={open} />
    {children}
    <Overlay title="Menu" kind="menu" open={shown === "menu"} onClose={close}>
      <nav className="mobile-menu" aria-label="Mobile store">
        {[...links, ["/collections", "Collections"], ["/wishlist", "Wishlist"], ["/account", "Account"]].map(([href, label]) =>
          <Link key={href} href={href} onClick={close}>{label}<ArrowRight size={19} aria-hidden /></Link>)}
      </nav>
    </Overlay>
    <Overlay title="Search" kind="search" open={shown === "search"} onClose={close}><SearchPanel onClose={close} /></Overlay>
    <Overlay title="Shopping bag" open={shown === "bag"} onClose={close}><BagContents drawer onNavigate={close} /></Overlay>
  </StoreUI.Provider>;
}

export function StoreHeader({ onOpen }: { onOpen: (panel: Panel) => void }) {
  const count = useDemo().bag.reduce((sum, entry) => sum + entry.quantity, 0);
  return <header className="store-header">
    <div className="site-width header-inner">
      <button className="icon-button mobile-menu-button" type="button" aria-label="Open menu" onClick={() => onOpen("menu")}><Menu aria-hidden size={23} /></button>
      <Link href="/" className="brand-link" aria-label="VOICEWEAR home"><Image src="/brand/wordmark-white.svg" alt="VOICEWEAR" width={208} height={27} priority /></Link>
      <nav className="desktop-nav" aria-label="Store">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      <div className="header-tools">
        <button className="icon-button" type="button" aria-label="Open search" onClick={() => onOpen("search")}><Search aria-hidden size={24} /></button>
        <Link className="icon-button desktop-tool" href="/wishlist" aria-label="Wishlist"><Heart aria-hidden size={23} /></Link>
        <Link className="icon-button desktop-tool" href="/account" aria-label="Account"><UserRound aria-hidden size={23} /></Link>
        <button className="icon-button bag-button" type="button" aria-label={`Open shopping bag${count ? `, ${count} items` : ""}`} onClick={() => onOpen("bag")}>
          <ShoppingBag aria-hidden size={23} />{count > 0 && <span className="bag-count" aria-hidden>{count}</span>}
        </button>
      </div>
    </div>
  </header>;
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const data = useDemo();
  const router = useRouter();
  const results = searchProducts(data, query).slice(0, 4);
  const resultsHref = `/search?q=${encodeURIComponent(query.trim())}`;

  return <>
    <form className="search-form" onSubmit={(event) => { event.preventDefault(); router.push(resultsHref); onClose(); }}>
      <label className="sr-only" htmlFor="header-search">Search products</label>
      <input data-initial-focus id="header-search" type="search" placeholder="Search tees, colours, or drops" value={query} onChange={(event) => setQuery(event.target.value)} />
      <button type="submit" className="icon-button" aria-label="Show search results"><Search size={21} aria-hidden /></button>
    </form>
    <p className="eyebrow search-suggestions-title">{query.trim() ? "Matching products" : "Popular right now"}</p>
    <div className="search-suggestions">
      {results.map((product) => <Link key={product.id} href={productHref(product.slug)} onClick={onClose}>
        <Image src={productImages(product)[0]} alt="" width={64} height={60} /><span>{product.name}<small>{formatMoney(product.price)}</small></span><ArrowRight size={18} aria-hidden />
      </Link>)}
      {!results.length && <p role="status">No products found. Try a different search.</p>}
    </div>
    {query.trim() && results.length > 0 && <ActionLink href={resultsHref} onClick={onClose}>View all results</ActionLink>}
  </>;
}
