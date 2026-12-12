"use client";

import { adminProductHref } from "@/lib/demo/routes";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AdminSearch, AdminTable, AdminTitle, Status, includesTerm } from "@/features/admin/ui";
import { updateDemo, useDemo } from "@/lib/demo/store";

export function InventoryContent({ initialFilter = "" }: { initialFilter?: string }) {
  const { products } = useDemo();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [message, setMessage] = useState("");
  const rows = products.flatMap((product) => product.variants.map((variant) => ({ product, variant }))).filter(({ product, variant }) =>
    includesTerm(query, product.name, variant.colour, variant.size) && (!filter || (filter === "low" ? variant.stock < 5 : variant.stock === 0)),
  );

  function save(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const field = new FormData(event.currentTarget).get("stock");
    const stock = Number(field);
    if (field === "" || !Number.isSafeInteger(stock) || stock < 0 || stock > 9999) { setMessage("Enter whole units between 0 and 9,999."); return; }
    updateDemo((data) => ({
      ...data,
      products: data.products.map((product) => product.variants.some((entry) => entry.id === id)
        ? { ...product, variants: product.variants.map((entry) => entry.id === id ? { ...entry, stock } : entry) }
        : product),
    }));
    setMessage("Stock updated.");
  }

  return <>
    <AdminTitle title="Inventory" subtitle="Check on-hand quantities and adjust variant stock." />
    <section className="admin-panel">
      <div className="admin-controls"><AdminSearch value={query} onChange={setQuery} label="Search inventory" />
        <select aria-label="Stock level" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">All stock levels</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>{message && <p role="status">{message}</p>}
      </div>
      <AdminTable headers={["Product", "Colour", "Size", "On hand", "Stock status", "Adjustment"]} empty={!rows.length}>
        {rows.map(({ product, variant }) => <tr key={variant.id}>
          <td><Link href={adminProductHref(product.id)}>{product.name}</Link></td><td>{variant.colour}</td><td>{variant.size}</td><td>{variant.stock}</td>
          <td><Status value={variant.stock === 0 ? "Out of stock" : variant.stock < 5 ? "Low stock" : "In stock"} /></td>
          <td><form key={variant.stock} className="admin-inline-form" onSubmit={(event) => save(event, variant.id)}>
            <input name="stock" aria-label={`Stock for ${product.name} ${variant.colour} ${variant.size}`} type="number" min="0" max="9999" required defaultValue={variant.stock} /><button type="submit" className="admin-action secondary">Update</button>
          </form></td>
        </tr>)}
      </AdminTable>
    </section>
  </>;
}
