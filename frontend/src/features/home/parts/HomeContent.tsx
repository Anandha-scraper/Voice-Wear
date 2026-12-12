"use client";

import { collectionHref } from "@/lib/demo/routes";
import Image from "next/image";
import { useDemo } from "@/lib/demo/store";
import { image } from "@/lib/demo/catalog";
import { ActionLink, ProductCard } from "@/features/storefront/ui";

export function CustomTeaser({ standalone = false }: { standalone?: boolean }) {
  const content = useDemo().content;
  const Title = standalone ? "h1" : "h2";
  return <section className={`custom-section${standalone ? " custom-standalone" : ""}`} aria-labelledby="custom-title">
    <div className="site-width custom-inner">
      <div className="custom-copy">
        <Title id="custom-title" className="display">{content.customTitle.replace(/t-shirt/gi, (phrase) => phrase.replace("-", "‑"))}</Title>
        <svg className="ink-mark" viewBox="0 0 150 18" aria-hidden><path d="M2 12C47 4 106 2 148 4 105 4 50 10 30 17c37-5 62-6 91-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
      </div>
      <div className="custom-art"><Image src={image("custom")} alt="Black oversized VOICEWEAR T-shirt" fill sizes="(max-width: 700px) 64vw, 30vw" /></div>
      <div className="custom-info">
        <p className="eyebrow"><span className="status-dot" /> Coming soon</p>
        <p>{content.customText}</p>
        <ActionLink href={standalone ? "/products" : "/customise"}>{standalone ? "Shop the tees" : "Explore custom tees"}</ActionLink>
      </div>
    </div>
  </section>;
}

export function HomeContent() {
  const data = useDemo();
  const featured = data.collections[0];
  const selection = featured?.featuredIds.map((id) => data.products.find((product) => product.id === id && product.active)).filter((product) => product !== undefined) ?? [];
  const products = (selection.length ? selection : data.products.filter((product) => product.active && product.collectionId === featured?.id)).slice(0, 3);

  return <>
    <section className="hero" aria-labelledby="hero-title">
      <picture>
        <source media="(max-width: 700px)" srcSet={image("hero-mobile")} />
        {/* A picture source supplies a separate crop on small screens. */}
        <img src={image("hero")} alt="" fetchPriority="high" className="hero-photo" />
      </picture>
      <div className="site-width hero-inner">
        <h1 id="hero-title" className="display">{data.content.heroTitle}</h1>
        <p>{data.content.heroText}</p>
        <div className="hero-actions">
          <ActionLink href={featured ? collectionHref(featured.slug) : "/products"} light>Shop the drop</ActionLink>
          <ActionLink href="/customise" outline arrow={false}>Create your tee</ActionLink>
        </div>
      </div>
    </section>
    <CustomTeaser />
    {featured && <section className="drop-section" aria-labelledby="drop-title">
      <div className="site-width drop-inner">
        <div className="drop-heading">
          <p className="eyebrow">{featured.drop}</p>
          <h2 className="display" id="drop-title">{featured.name}</h2>
          <p>{featured.description}</p>
          <ActionLink href={collectionHref(featured.slug)}>Explore collection</ActionLink>
        </div>
        <div className="drop-products">{products.map((product) => <ProductCard key={product.id} product={product} compact />)}</div>
      </div>
    </section>}
  </>;
}
