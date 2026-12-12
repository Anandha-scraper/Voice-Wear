import Image from "next/image";
import Link from "next/link";

export function StoreFooter() {
  return <footer className="store-footer">
    <div className="site-width footer-inner">
      <div className="footer-brand"><Link href="/" aria-label="VOICEWEAR home"><Image src="/brand/wordmark-white.svg" width={190} height={25} alt="VOICEWEAR" /></Link><p>Wear Your Voice.</p></div>
      <nav aria-label="Explore"><Link href="/products">Shop</Link><Link href="/collections">Collections</Link><Link href="/customise">Customize</Link><Link href="/our-story">Our Story</Link></nav>
      <nav aria-label="Help"><Link href="/faq">FAQ</Link><Link href="/shipping-returns">Shipping &amp; Returns</Link><Link href="/contact">Contact</Link></nav>
      <div className="footer-account"><Link href="/account">My account</Link><Link href="/wishlist">Wishlist</Link><p>© VOICEWEAR</p></div>
    </div>
  </footer>;
}
