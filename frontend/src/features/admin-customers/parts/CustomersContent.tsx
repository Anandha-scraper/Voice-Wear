"use client";

import { adminOrderHref } from "@/lib/demo/routes";
import Link from "next/link";
import { useState } from "react";
import { AdminSearch, AdminTable, AdminTitle, includesTerm } from "@/features/admin/ui";
import { useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

export function CustomersContent() {
  const { customers, orders } = useDemo();
  const [query, setQuery] = useState("");
  const [selected, select] = useState("");
  const customer = customers.find((entry) => entry.id === selected);
  const visible = customers.filter((entry) => includesTerm(query, entry.name, entry.email));
  return <>
    <AdminTitle title="Customers" subtitle="Browse demo profiles and their purchase history." />
    <section className="admin-panel"><div className="admin-controls"><AdminSearch value={query} onChange={setQuery} label="Search customers" /></div>
      <AdminTable headers={["Name", "Email", "Orders", "Order value"]} empty={!visible.length}>
        {visible.map((entry) => {
          const purchases = orders.filter((order) => order.customerId === entry.id);
          return <tr key={entry.id}><td><button className="text-button" type="button" onClick={() => select(entry.id)}>{entry.name}</button></td><td>{entry.email}</td><td>{purchases.length}</td><td>{formatMoney(purchases.reduce((sum, order) => sum + order.totals.total, 0))}</td></tr>;
        })}
      </AdminTable>
    </section>
    {customer && <section className="admin-panel admin-form customer-panel"><div className="admin-panel-heading"><h2>{customer.name}</h2><button className="text-button" type="button" onClick={() => select("")}>Close details</button></div>
      <p>{customer.email}</p><p>{customer.addresses.length} saved {customer.addresses.length === 1 ? "address" : "addresses"}</p>
      <ul>{orders.filter((order) => order.customerId === customer.id).map((order) => <li key={order.id}><Link href={adminOrderHref(order.id)}>{order.id}</Link> · {order.status}</li>)}</ul>
    </section>}
  </>;
}
