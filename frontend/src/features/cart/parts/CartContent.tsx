"use client";

import { productHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { productImages } from "@/lib/demo/catalog";
import { bagLines, checkoutTotals, freeDelivery, type Totals } from "@/lib/demo/orders";
import { setBagQuantity, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";
import { ActionLink, Empty, PageTitle, Quantity } from "@/features/storefront/ui";

export function PriceSummary({ totals }: { totals: Totals }) {
  return <dl className="price-summary">
    <div><dt>Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
    <div><dt>Delivery</dt><dd>{totals.delivery ? formatMoney(totals.delivery) : "Free"}</dd></div>
    {!!totals.discount && <div><dt>Discount</dt><dd>−{formatMoney(totals.discount)}</dd></div>}
    <div className="price-total"><dt>Total</dt><dd>{formatMoney(totals.total)}</dd></div>
  </dl>;
}

export function BagContents({ drawer = false, onNavigate }: { drawer?: boolean; onNavigate?: () => void }) {
  const { products, bag } = useDemo();
  const [message, setMessage] = useState("");
  const lines = bagLines(products, bag);
  const totals = checkoutTotals(lines);
  const invalid = lines.some(({ product, variant, quantity }) => !product.active || variant.stock < quantity);

  if (!lines.length) return <Empty title="Your bag is empty"><p>Explore the latest drop to get started.</p><ActionLink href="/products" onClick={onNavigate}>Shop tees</ActionLink></Empty>;
  return <div className={drawer ? "bag-drawer" : "cart-grid"}>
    <div className="bag-items">
      {lines.map(({ product, variant, quantity }) => <article key={variant.id} className="bag-item">
        <Link href={productHref(product.slug)} className="bag-image" onClick={onNavigate}><Image src={productImages(product, variant.colour)[0]} alt={product.name} fill sizes="110px" /></Link>
        <div className="bag-item-details"><Link href={productHref(product.slug)} onClick={onNavigate}>{product.name}</Link>
          <p>{variant.colour} / {variant.size}</p>
          {!product.active || variant.stock < quantity ? <p className="form-message">Only {product.active ? variant.stock : 0} available</p> : null}
          <Quantity value={quantity} max={product.active ? variant.stock : 0} label={`${product.name} quantity`}
            onChange={(value) => setMessage(setBagQuantity(variant.id, value))} />
          {product.active && variant.stock > 0 && variant.stock < quantity && <button type="button" className="text-button" onClick={() => setMessage(setBagQuantity(variant.id, variant.stock))}>Set to {variant.stock}</button>}
        </div>
        <div className="bag-item-end"><strong>{formatMoney(product.price * quantity)}</strong><button className="icon-button" type="button" aria-label={`Remove ${product.name} from bag`}
          onClick={() => setMessage(setBagQuantity(variant.id, 0))}><Trash2 aria-hidden size={17} /></button></div>
      </article>)}
      {message && <p className="form-message" role="alert">{message}</p>}
    </div>
    <aside className="cart-summary">
      {!drawer && <h2>Order summary</h2>}
      {totals.delivery > 0 && <p className="muted">Free delivery on orders of {formatMoney(freeDelivery)} or more.</p>}
      <PriceSummary totals={totals} />
      {invalid ? <p className="form-message">Update unavailable items to proceed to checkout.</p> : <ActionLink href="/checkout" onClick={onNavigate}>Checkout</ActionLink>}
      {drawer && <Link href="/cart" onClick={onNavigate} className="bag-full-link">View bag <ArrowRight size={16} aria-hidden /></Link>}
    </aside>
  </div>;
}

export function CartContent() {
  return <div className="site-width content-section"><PageTitle title="Shopping bag" /><BagContents /></div>;
}
