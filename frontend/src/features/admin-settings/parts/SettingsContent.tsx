"use client";

import { useState, type FormEvent } from "react";
import { AdminLink, AdminTitle } from "@/features/admin/ui";
import { type Content } from "@/lib/demo/catalog";
import { updateDemo, useDemo } from "@/lib/demo/store";

const sections: { title: string; fields: { key: keyof Content; label: string; rows: number; maxLength: number }[] }[] = [
  { title: "Homepage", fields: [
    { key: "heroTitle", label: "Hero headline", rows: 3, maxLength: 55 },
    { key: "heroText", label: "Hero description", rows: 2, maxLength: 160 },
    { key: "customTitle", label: "Customize headline", rows: 2, maxLength: 55 },
    { key: "customText", label: "Coming Soon copy", rows: 2, maxLength: 220 },
  ] },
  { title: "Information pages", fields: [
    { key: "story", label: "Our Story", rows: 4, maxLength: 1400 },
    { key: "contact", label: "Contact intro", rows: 2, maxLength: 300 },
    { key: "shipping", label: "Shipping and Returns", rows: 4, maxLength: 1400 },
    { key: "faq", label: "FAQ (one question|answer per line)", rows: 6, maxLength: 2500 },
  ] },
];

export function SettingsContent() {
  const { content } = useDemo();
  return <>
    <AdminTitle title="Website content" subtitle="Edit copy for the homepage and information pages."><AdminLink href="/">View storefront</AdminLink></AdminTitle>
    <ContentForm content={content} />
  </>;
}

function ContentForm({ content }: { content: Content }) {
  const [message, setMessage] = useState("");
  const [values, setValues] = useState(content);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as Content;
    if (Object.values(next).some((value) => !value)) { setMessage("Complete all content fields first."); return; }
    if (next.faq.split("\n").some((line) => line.trim() && line.split("|").filter((part) => part.trim()).length < 2)) { setMessage("Use question|answer format for each FAQ line."); return; }
    updateDemo((data) => ({ ...data, content: next }));
    setMessage("Website content saved.");
  }
  return <form className="admin-editor" onSubmit={save}>
    {sections.map(({ title, fields }) => <section className="admin-panel admin-form" key={title}><h2>{title}</h2>
      <div className="fields-grid">{fields.map(({ key, label, rows, maxLength }) => <label key={key}>{label}
        <textarea required value={values[key]} rows={rows} maxLength={maxLength} onChange={(event) => setValues({ ...values, [key]: event.target.value })} />
      </label>)}</div>
    </section>)}
    <div className="button-row"><button type="submit" className="admin-action">Publish content</button>{message && <p role="status">{message}</p>}</div>
  </form>;
}
