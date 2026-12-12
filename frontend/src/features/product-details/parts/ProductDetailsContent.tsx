"use client";

import { collectionHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { useStoreUI } from "@/components/layout/StoreHeader";
import { colours, productImages, sizes, type Product } from "@/lib/demo/catalog";
import { addToBag, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";
import { ActionLink, BackLink, Empty, Favourite, Overlay, Quantity } from "@/features/storefront/ui";

export function ProductDetailsContent({ slug }: { slug: string }) {
  const data = useDemo();
  const product = data.products.find((entry) => entry.slug === slug && entry.active);
  if (!product) return <div className="site-width content-section"><Empty title="Product unavailable"><ActionLink href="/products">Browse tees</ActionLink></Empty></div>;
  return <Details key={product.id} product={product} collection={data.collections.find((entry) => entry.id === product.collectionId)} />;
}

function Details({ product, collection }: { product: Product; collection?: { name: string; slug: string } }) {
  const open = useStoreUI();
  const palette = [...new Set(product.variants.map((variant) => variant.colour))];
  const [chosenColour, setColour] = useState(palette[0] ?? "");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState(0);
  const [guide, setGuide] = useState(false);
  const [message, setMessage] = useState("");
  const colour = palette.includes(chosenColour) ? chosenColour : palette[0];
  const variant = product.variants.find((entry) => entry.colour === colour && entry.size === size);
  const photos = productImages(product, colour);
  const labels = ["Front", "Back"];

  function add() {
    if (!variant?.stock) {
      setMessage("Select an available size to continue.");
      return;
    }
    const error = addToBag(variant.id, quantity);
    setMessage(error);
    if (!error) open("bag");
  }

  return <div className="site-width content-section product-detail">
    <BackLink href="/products">Shop all</BackLink>
    <div className="detail-grid">
      <div className="detail-gallery">
        <div className="detail-photo"><Image key={photos[view]} src={photos[view]} alt={`${product.name}, ${colour ?? ""}, ${labels[view].toLowerCase()} view`} fill sizes="(max-width: 760px) 100vw, 55vw" priority /></div>
        <div className="detail-thumbs" aria-label="Product views">{photos.map((photo, index) => <button key={index} aria-pressed={index === view} onClick={() => setView(index)} type="button" aria-label={`Show ${labels[index].toLowerCase()} view`}>
          <Image src={photo} alt="" width={82} height={74} /><span>{labels[index]}</span></button>)}</div>
      </div>
      <section className="purchase-panel" aria-label="Purchase options">
        {collection && <Link className="eyebrow detail-collection" href={collectionHref(collection.slug)}>{collection.name}</Link>}
        <div className="detail-title"><h1 className="display">{product.name}</h1><Favourite product={product} /></div>
        <p className="detail-price">{formatMoney(product.price)}</p>
        <p className="detail-description">{product.description}</p>
        <fieldset><legend>Colour <span>{colour}</span></legend><div className="swatches">{palette.map((entry) => <button key={entry} type="button" aria-label={entry} aria-pressed={colour === entry}
          style={{ "--swatch": colours[entry] ?? "#a6a6a6" } as CSSProperties} onClick={() => { setColour(entry); setSize(""); setQuantity(1); setView(0); setMessage(""); }} />)}</div></fieldset>
        <div className="detail-size-field">
          <div className="detail-size-heading"><span id="variant-size-label">Size</span><button type="button" className="text-button" onClick={() => setGuide(true)}>Size guide</button></div>
          <div className="sizes" role="group" aria-labelledby="variant-size-label">{sizes.map((entry) => {
            const available = product.variants.some((option) => option.colour === colour && option.size === entry && option.stock > 0);
            return <button key={entry} type="button" aria-pressed={size === entry} disabled={!available} title={!available ? "Sold out" : undefined}
              onClick={() => { setSize(entry); setQuantity(1); setMessage(""); }}>{entry}</button>;
          })}</div>
        </div>
        <div className="purchase-actions"><Quantity value={quantity} max={variant?.stock ?? 1} onChange={setQuantity} />
          <button type="button" className="action" onClick={add} disabled={!!size && !variant?.stock}>Add to bag<ShoppingBag aria-hidden size={18} /></button></div>
        {message && <p className="form-message" role="alert">{message}</p>}
        <div className="detail-info">
          <details open><summary>Details &amp; care</summary><p>Oversized fit with drop shoulders. Heavyweight cotton jersey. Wash inside out with similar colours and air dry.</p></details>
          <details><summary>Shipping &amp; returns</summary><p>See the <Link href="/shipping-returns">shipping and returns page</Link> for demo delivery fees and estimates.</p></details>
        </div>
      </section>
    </div>
    <Overlay open={guide} onClose={() => setGuide(false)} title="Size guide" kind="modal">
      <p className="size-help">Garment measurements in centimetres. Chest is measured flat across the tee.</p>
      <table className="size-table"><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>
        {sizes.map((entry, index) => <tr key={entry}><th>{entry}</th><td>{54 + 2 * index}</td><td>{66 + 2 * index}</td></tr>)}
      </tbody></table>
    </Overlay>
  </div>;
}
