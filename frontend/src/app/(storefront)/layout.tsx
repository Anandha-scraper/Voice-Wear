import { StoreChrome } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <StoreChrome>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <main id="main-content" className="store-main">{children}</main>
    <StoreFooter />
  </StoreChrome>;
}
