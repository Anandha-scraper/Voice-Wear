"use client";

import { productHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Heart, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { productImages, type Product } from "@/lib/demo/catalog";
import { toggleWishlist, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

export function ActionLink({ href, children, light = false, outline = false, arrow = true, onClick }: {
  href: string; children: ReactNode; light?: boolean; outline?: boolean; arrow?: boolean; onClick?: () => void;
}) {
  return <Link href={href} className={`action${light ? " action-light" : ""}${outline ? " action-outline" : ""}`} onClick={onClick}>{children}{arrow && <ArrowRight aria-hidden size={18} />}</Link>;
}

export function PageTitle({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: ReactNode }) {
  return <header className="page-title">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1 className="display">{title}</h1>
    {children && <div className="page-intro">{children}</div>}
  </header>;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="back-link" href={href}><ArrowLeft aria-hidden size={16} />{children}</Link>;
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty-state"><h2>{title}</h2>{children}</div>;
}

export function Favourite({ product }: { product: Product }) {
  const saved = useDemo().wishlist.includes(product.id);
  return <button className="icon-button favourite" type="button" aria-label={`${saved ? "Remove" : "Save"} ${product.name}${saved ? " from wishlist" : " to wishlist"}`}
    aria-pressed={saved} onClick={() => toggleWishlist(product.id)}><Heart size={19} fill={saved ? "currentColor" : "none"} aria-hidden /></button>;
}

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const [front, back] = productImages(product);
  return <article className={`product-card${compact ? " compact-product" : ""}`}>
    <Link href={productHref(product.slug)} className="product-card-image" aria-label={`View ${product.name}`}>
      <Image src={front} alt={product.name} fill sizes={compact ? "(max-width: 700px) 43vw, 21vw" : "(max-width: 700px) 47vw, (max-width: 1000px) 32vw, 24vw"} />
      {!compact && back !== front && <Image src={back} alt="" fill sizes="(max-width: 700px) 47vw, 24vw" className="product-card-reverse" />}
    </Link>
    <div className="product-card-caption">
      <div><Link href={productHref(product.slug)}>{product.name}</Link><p>{formatMoney(product.price)}</p></div>
      <Favourite product={product} />
    </div>
  </article>;
}

export function Quantity({ value, max, onChange, label = "Quantity" }: { value: number; max: number; onChange: (value: number) => void; label?: string }) {
  return <div className="quantity" role="group" aria-label={label}>
    <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={15} aria-hidden /></button>
    <output aria-label={`Current ${label.toLowerCase()}`}>{value}</output>
    <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={15} aria-hidden /></button>
  </div>;
}

export function Overlay({ open, title, onClose, children, kind = "drawer" }: {
  open: boolean; title: string; onClose: () => void; children: ReactNode; kind?: "drawer" | "search" | "modal" | "menu";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = `overlay-${kind}-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-initial-focus]")?.focus({ preventScroll: true });
    }
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return <dialog ref={dialogRef} className={`overlay overlay-${kind}`} aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onKeyDown={(event) => {
      if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="overlay-body">
      <div className="overlay-heading"><h2 id={titleId}>{title}</h2>
        <button className="icon-button" type="button" aria-label={`Close ${title.toLowerCase()}`} onClick={onClose}><X aria-hidden size={24} /></button>
      </div>
      {open && children}
    </div>
  </dialog>;
}
