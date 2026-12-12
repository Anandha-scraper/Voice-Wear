"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { type ReactNode } from "react";

export function AdminTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return <header className="admin-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{children}</header>;
}

export function AdminLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="admin-action" href={href}>{children}</Link>;
}

export function AdminSearch({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <label className="admin-search"><Search aria-hidden size={17} /><span className="sr-only">{label}</span><input type="search" placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

export function AdminTable({ headers, children, empty }: { headers: string[]; children: ReactNode; empty?: boolean }) {
  return <div className="admin-table-wrap"><table className="admin-table">
    <thead><tr>{headers.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
    <tbody>{empty ? <tr><td colSpan={headers.length}>No matching records.</td></tr> : children}</tbody>
  </table></div>;
}

export function Status({ value }: { value: string }) {
  return <span className="admin-status" data-status={value.toLowerCase().replace(/\s+/g, "-")}>{value}</span>;
}

export function includesTerm(query: string, ...values: unknown[]) {
  return values.join(" ").toLowerCase().includes(query.trim().toLowerCase());
}
