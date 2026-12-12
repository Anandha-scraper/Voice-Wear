"use client";

import { useState, type FormEvent } from "react";
import { AdminTable, AdminTitle, Status } from "@/features/admin/ui";
import { image, slugify, type Category, type Collection, type Discount } from "@/lib/demo/catalog";
import { updateDemo, useDemo } from "@/lib/demo/store";

const getValue = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

export function CategoriesContent() {
  const { categories, products } = useDemo();
  const [editing, setEditing] = useState<Category | null>(null);
  const [message, setMessage] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = getValue(new FormData(form), "name");
    if (!slugify(name)) { setMessage("Enter a category name."); return; }
    let saved = false;
    updateDemo((data) => {
      if (data.categories.some((entry) => entry.id !== editing?.id && slugify(entry.name) === slugify(name))) return data;
      saved = true;
      const category = { id: editing?.id ?? crypto.randomUUID(), name };
      return { ...data, categories: editing ? data.categories.map((entry) => entry.id === editing.id ? category : entry) : [...data.categories, category] };
    });
    setMessage(saved ? "Category saved." : "A category already uses this name.");
    if (saved) { setEditing(null); form.reset(); }
  }
  return <>
    <AdminTitle title="Categories" subtitle="Organize the storefront’s product filters." />
    <div className="admin-management"><section className="admin-panel">
      <AdminTable headers={["Category", "Products", "Action"]} empty={!categories.length}>
        {categories.map((category) => <tr key={category.id}><td>{category.name}</td><td>{products.filter((product) => product.categoryId === category.id).length}</td>
          <td><button type="button" className="text-button" onClick={() => { setEditing(category); setMessage(""); }}>Edit</button></td></tr>)}
      </AdminTable>
    </section>
    <form key={editing?.id ?? "new"} className="admin-panel admin-form form-stack" onSubmit={save}>
      <h2>{editing ? "Edit category" : "Add category"}</h2><label>Name<input name="name" required defaultValue={editing?.name} maxLength={60} /></label>
      <div className="button-row"><button className="admin-action" type="submit">Save category</button>{editing && <button className="text-button" type="button" onClick={() => { setEditing(null); setMessage(""); }}>Cancel</button>}</div>
      {message && <p role="status">{message}</p>}
    </form></div>
  </>;
}

export function CollectionsAdminContent() {
  const { collections, products } = useDemo();
  const [editing, setEditing] = useState<Collection | null>(null);
  const [message, setMessage] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = getValue(fields, "name");
    const slug = editing?.slug ?? slugify(name);
    const drop = getValue(fields, "drop");
    const description = getValue(fields, "description");
    const photo = getValue(fields, "image");
    const featuredIds = fields.getAll("featured").map(String);
    if (!slug || !name || !drop || !description) { setMessage("Enter the collection details."); return; }
    if (featuredIds.length > 3) { setMessage("Choose up to three featured products."); return; }
    let saved = false;
    updateDemo((data) => {
      if (data.collections.some((entry) => entry.id !== editing?.id && entry.slug === slug)) return data;
      saved = true;
      const collection = { id: editing?.id ?? crypto.randomUUID(), slug, name, description, drop, image: photo, featuredIds };
      return { ...data, collections: editing
        ? data.collections.map((entry) => entry.id === editing.id ? collection : entry)
        : [...data.collections, collection] };
    });
    setMessage(saved ? "Collection saved." : "A collection already uses that URL.");
    if (saved) { setEditing(null); form.reset(); }
  }

  return <>
    <AdminTitle title="Collections" subtitle="Manage storefront drops, campaign details, and featured tees." />
    <div className="admin-management"><section className="admin-panel">
      <AdminTable headers={["Collection", "Drop", "Products", "Action"]} empty={!collections.length}>
        {collections.map((collection) => <tr key={collection.id}><td>{collection.name}</td><td>{collection.drop}</td><td>{products.filter((product) => product.collectionId === collection.id).length}</td>
          <td><button type="button" className="text-button" onClick={() => { setEditing(collection); setMessage(""); }}>Edit</button></td></tr>)}
      </AdminTable>
    </section>
    <form key={editing?.id ?? "new"} className="admin-panel admin-form form-stack" onSubmit={save}>
      <h2>{editing ? "Edit collection" : "Add collection"}</h2>
      <label>Name<input name="name" required maxLength={60} defaultValue={editing?.name} /></label>
      <label>Drop label<input name="drop" required maxLength={25} defaultValue={editing?.drop} /></label>
      <label>Description<textarea name="description" required maxLength={250} rows={3} defaultValue={editing?.description} /></label>
      <label>Campaign photo<select name="image" defaultValue={editing?.image ?? image("campaign")}><option value={image("campaign")}>Discipline campaign</option><option value={image("campaign-off-duty")}>Off Duty campaign</option></select></label>
      {editing && <fieldset><legend>Featured products</legend>{products.filter((product) => product.collectionId === editing.id && product.active).map((product) =>
        <label className="check-field" key={product.id}><input type="checkbox" name="featured" value={product.id} defaultChecked={editing.featuredIds.includes(product.id)} /> {product.name}</label>,
      )}</fieldset>}
      <div className="button-row"><button className="admin-action" type="submit">Save collection</button>{editing && <button className="text-button" type="button" onClick={() => { setEditing(null); setMessage(""); }}>Cancel</button>}</div>
      {message && <p role="status">{message}</p>}
    </form></div>
  </>;
}

export function DiscountsContent() {
  const { discounts } = useDemo();
  const [editing, setEditing] = useState<Discount | null>(null);
  const [message, setMessage] = useState("");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const code = getValue(fields, "code").toUpperCase();
    const percent = Number(getValue(fields, "percent"));
    const active = fields.has("active");
    if (!/^[A-Z0-9-]{3,24}$/.test(code) || !Number.isInteger(percent) || percent < 1 || percent > 90) {
      setMessage("Use 3–24 letters, digits or hyphens, and a percentage from 1 to 90.");
      return;
    }
    let saved = false;
    updateDemo((data) => {
      if (data.discounts.some((entry) => entry.code === code && entry.code !== editing?.code)) return data;
      const next = { code, percent, active };
      saved = true;
      return { ...data, discounts: editing ? data.discounts.map((entry) => entry.code === editing.code ? next : entry) : [...data.discounts, next] };
    });
    setMessage(saved ? "Discount saved." : "This code already exists.");
    if (saved) { setEditing(null); form.reset(); }
  }
  return <>
    <AdminTitle title="Discounts" subtitle="Manage percentage codes for the demo checkout." />
    <div className="admin-management"><section className="admin-panel">
      <AdminTable headers={["Code", "Discount", "Status", "Action"]} empty={!discounts.length}>
        {discounts.map((entry) => <tr key={entry.code}><td>{entry.code}</td><td>{entry.percent}%</td><td><Status value={entry.active ? "Active" : "Inactive"} /></td>
          <td><button className="text-button" type="button" onClick={() => { setEditing(entry); setMessage(""); }}>Edit</button></td></tr>)}
      </AdminTable>
    </section>
    <form key={editing?.code ?? "new"} className="admin-panel admin-form form-stack" onSubmit={save}>
      <h2>{editing ? "Edit discount" : "Add discount"}</h2>
      <label>Code<input name="code" required minLength={3} maxLength={24} defaultValue={editing?.code} /></label>
      <label>Percentage<input name="percent" type="number" required min="1" max="90" defaultValue={editing?.percent} /></label>
      <label className="check-field"><input name="active" type="checkbox" defaultChecked={editing?.active ?? true} /> Active</label>
      <div className="button-row"><button type="submit" className="admin-action">Save discount</button>{editing && <button className="text-button" type="button" onClick={() => { setEditing(null); setMessage(""); }}>Cancel</button>}</div>
      {message && <p role="status">{message}</p>}
    </form></div>
  </>;
}
