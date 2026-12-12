"use client";

import { adminOrderHref } from "@/lib/demo/routes";
import Link from "next/link";
import { useState } from "react";
import { OrderDetails } from "@/features/account/parts/AccountContent";
import { AdminLink, AdminSearch, AdminTable, AdminTitle, Status, includesTerm } from "@/features/admin/ui";
import { dateLabel, statuses } from "@/lib/demo/orders";
import { advanceOrder, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

export function OrdersContent({ orderId }: { orderId?: string }) {
  const { orders } = useDemo();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  if (orderId) {
    const order = orders.find((entry) => entry.id === orderId);
    if (!order) return <AdminTitle title="Order unavailable"><AdminLink href="/admin/orders">All orders</AdminLink></AdminTitle>;
    const next = statuses[statuses.indexOf(order.status) + 1];
    return <>
      <AdminTitle title={order.id} subtitle={`${order.email} · ${dateLabel(order.createdAt)}`}><AdminLink href="/admin/orders">All orders</AdminLink></AdminTitle>
      <section className="admin-panel admin-form">
        <div className="admin-panel-heading order-admin-heading"><h2>Fulfillment</h2><Status value={order.status} />{next && <button className="admin-action" type="button" onClick={() => advanceOrder(order.id, next)}>Mark as {next.toLowerCase()}</button>}</div>
        <OrderDetails order={order} />
      </section>
    </>;
  }
  const results = orders.filter((order) => includesTerm(query, order.id, order.email, order.address.name) && (!filter || order.status === filter));
  return <>
    <AdminTitle title="Orders" subtitle="Review orders and update fulfillment." />
    <section className="admin-panel"><div className="admin-controls"><AdminSearch value={query} onChange={setQuery} label="Search orders" />
      <select aria-label="Order status" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">All statuses</option>{statuses.map((entry) => <option key={entry}>{entry}</option>)}</select></div>
      <AdminTable headers={["Order", "Customer", "Date", "Payment", "Status", "Total"]} empty={!results.length}>
        {results.map((order) => <tr key={order.id}><td><Link href={adminOrderHref(order.id)}>{order.id}</Link></td><td>{order.address.name}</td><td>{dateLabel(order.createdAt)}</td><td>{order.payment}</td><td><Status value={order.status} /></td><td>{formatMoney(order.totals.total)}</td></tr>)}
      </AdminTable>
    </section>
  </>;
}
