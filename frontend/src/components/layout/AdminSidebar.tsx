"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Boxes, CirclePercent, ClipboardList, FileText, Grid2X2, LayoutDashboard, Package, Tags, Users } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/collections", label: "Collections", Icon: Grid2X2 },
  { href: "/admin/categories", label: "Categories", Icon: Tags },
  { href: "/admin/inventory", label: "Inventory", Icon: Boxes },
  { href: "/admin/orders", label: "Orders", Icon: ClipboardList },
  { href: "/admin/customers", label: "Customers", Icon: Users },
  { href: "/admin/discounts", label: "Discounts", Icon: CirclePercent },
  { href: "/admin/settings", label: "Website content", Icon: FileText },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return <aside className="admin-sidebar">
    <Link href="/admin" className="admin-brand" aria-label="VOICEWEAR admin"><Image src="/brand/wordmark-black.svg" alt="VOICEWEAR" width={148} height={19} priority /></Link>
    <nav aria-label="Admin">{links.map(({ href, label, Icon }) => {
      const active = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
      return <Link key={href} href={href} aria-current={active ? "page" : undefined}><Icon aria-hidden size={17} />{label}</Link>;
    })}</nav>
    <Link href="/" className="admin-store-link">View storefront <ArrowUpRight size={15} aria-hidden /></Link>
  </aside>;
}
