"use client";

import { adminOrderHref } from "@/lib/demo/routes";
import Link from "next/link";
import { ArrowUpRight, Boxes, ClipboardList, IndianRupee, Package } from "lucide-react";
import { AdminLink, AdminTable, AdminTitle, Status } from "@/features/admin/ui";
import { dateLabel } from "@/lib/demo/orders";
import { useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

export function DashboardContent() {
  const { products, orders } = useDemo();
  const visible = products.filter((product) => product.active);
  const lowStock = visible.flatMap((product) => product.variants).filter((variant) => variant.stock < 5).length;
  const total = orders.reduce((sum, order) => sum + order.totals.total, 0);
  const metrics = [
    { label: "Order value", value: formatMoney(total), href: "/admin/orders", Icon: IndianRupee },
    { label: "Open orders", value: orders.filter((order) => order.status !== "Delivered").length, href: "/admin/orders", Icon: ClipboardList },
    { label: "Live products", value: visible.length, href: "/admin/products", Icon: Package },
    { label: "Low-stock variants", value: lowStock, href: "/admin/inventory?stock=low", Icon: Boxes },
  ];
  return <>
    <AdminTitle title="Overview" subtitle="Orders, catalog, and inventory at a glance."><AdminLink href="/admin/products/new">Add product</AdminLink></AdminTitle>
    <div className="admin-stats">{metrics.map(({ label, value, href, Icon }) => <Link href={href} key={label}><span><Icon size={18} aria-hidden />{label}<ArrowUpRight size={15} aria-hidden /></span><strong>{value}</strong></Link>)}</div>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>Recent orders</h2><Link href="/admin/orders">View all orders <ArrowUpRight size={15} aria-hidden /></Link></div>
      <AdminTable headers={["Order", "Customer", "Date", "Status", "Total"]} empty={!orders.length}>
        {orders.slice(0, 6).map((order) => <tr key={order.id}><td><Link href={adminOrderHref(order.id)}>{order.id}</Link></td><td>{order.address.name}</td><td>{dateLabel(order.createdAt)}</td><td><Status value={order.status} /></td><td>{formatMoney(order.totals.total)}</td></tr>)}
      </AdminTable>
    </section>
  </>;
}
