"use client";

import { accountOrderHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { PriceSummary } from "@/features/cart/parts/CartContent";
import { AddressFields, addressFromForm, addressValid } from "@/features/checkout/parts/AddressFields";
import { ActionLink, BackLink, Empty, PageTitle } from "@/features/storefront/ui";
import { dateLabel, statuses, type Address, type Order } from "@/lib/demo/orders";
import { activeCustomer, isDemoAdminEmail, startSession, updateDemo, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";

const tabs = [["/account", "Profile"], ["/account/addresses", "Addresses"], ["/account/orders", "Orders"]];

function AccountLayout({ title, tab, children }: { title: string; tab: string; children: ReactNode }) {
  return <div className="site-width content-section"><PageTitle title={title} />
    <div className="account-grid"><nav aria-label="My account">{tabs.map(([href, label]) => <Link key={href} href={href} aria-current={tab === label ? "page" : undefined}>{label}<ArrowRight size={16} aria-hidden /></Link>)}
      <button type="button" className="text-button" onClick={() => updateDemo((data) => ({ ...data, customerId: null }))}>Sign out</button>
    </nav><div>{children}</div></div>
  </div>;
}

function SignIn({ returnTo }: { returnTo?: string }) {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (register && !name) { setMessage("Enter your name to create an account."); return; }
    const email = String(form.get("email"));
    const error = startSession(email, register ? name : undefined);
    setMessage(error);
    if (error) return;
    if (isDemoAdminEmail(email)) router.replace("/admin");
    else if (returnTo) router.push(returnTo);
  }

  return <div className="site-width content-section sign-in">
    <PageTitle title={register ? "Create account" : "My account"}><p>Use the demo account or register a profile in this browser.</p></PageTitle>
    <form onSubmit={submit} className="form-stack">
      {register && <label>Name<input name="name" required autoComplete="name" maxLength={80} /></label>}
      <label>Email<input name="email" type="email" required autoComplete="email" placeholder="aarav@example.com" maxLength={160} /></label>
      {message && <p className="form-message" role="alert">{message}</p>}
      <button type="submit" className="action">{register ? "Create demo account" : "Sign in"}<ArrowRight size={17} aria-hidden /></button>
    </form>
    <div className="signin-actions">
      {!register && <button type="button" className="text-button" onClick={() => { const error = startSession("aarav@example.com"); setMessage(error); if (!error && returnTo) router.push(returnTo); }}>Use demo account</button>}
      <button type="button" className="text-button" onClick={() => { setRegister(!register); setMessage(""); }}>{register ? "Back to sign in" : "Create an account"}</button>
    </div>
  </div>;
}

export function AccountEntry() {
  const next = useSearchParams().get("next");
  return <AccountContent returnTo={next === "checkout" ? "/checkout" : undefined} />;
}

export function AccountContent({ returnTo }: { returnTo?: string }) {
  const data = useDemo();
  const customer = activeCustomer(data);
  const [message, setMessage] = useState("");
  if (data.adminSignedIn) return <div className="site-width content-section"><PageTitle title="My account" /><ActionLink href="/admin">Open demo admin</ActionLink></div>;
  if (!customer) return <SignIn returnTo={returnTo} />;
  const customerId = customer.id;
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (!name) { setMessage("Enter your name."); return; }
    updateDemo((data) => ({ ...data, customers: data.customers.map((entry) => entry.id === customerId ? { ...entry, name } : entry) }));
    setMessage("Profile saved.");
  }
  return <AccountLayout title="My account" tab="Profile">
    <h2>Profile details</h2>
    <form onSubmit={save} className="form-stack profile-form" key={customer.id}>
      <label>Name<input name="name" required defaultValue={customer.name} autoComplete="name" maxLength={80} /></label>
      <label>Email<input type="email" value={customer.email} readOnly /></label>
      <button type="submit" className="action">Save profile</button>
      {message && <p role="status">{message}</p>}
    </form>
  </AccountLayout>;
}

export function AddressesContent() {
  const customer = activeCustomer(useDemo());
  const [edit, setEdit] = useState<Address | "new" | null>(null);
  const [message, setMessage] = useState("");
  if (!customer) return <SignIn returnTo="/account/addresses" />;
  const id = customer.id;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = addressFromForm(new FormData(event.currentTarget), typeof edit === "object" && edit ? edit.id : undefined);
    if (!addressValid(next)) { setMessage("Enter a complete address and a valid phone number."); return; }
    updateDemo((data) => ({ ...data, customers: data.customers.map((entry) => {
      if (entry.id !== id) return entry;
      const exists = entry.addresses.some((address) => address.id === next.id);
      return { ...entry, addresses: exists ? entry.addresses.map((entry) => entry.id === next.id ? next : entry) : [...entry.addresses, next] };
    }) }));
    setEdit(null);
    setMessage("Address saved.");
  }

  return <AccountLayout title="Saved addresses" tab="Addresses">
    {customer.addresses.length ? <div className="address-list">{customer.addresses.map((entry) => <article key={entry.id}>
      <h2>{entry.name}</h2><p>{entry.line}<br />{entry.city}, {entry.state} {entry.pin}<br />{entry.phone}</p>
      <div><button className="text-button" type="button" onClick={() => { setEdit(entry); setMessage(""); }}>Edit</button>
        <button className="text-button" type="button" onClick={() => {
          updateDemo((data) => ({ ...data, customers: data.customers.map((customer) => customer.id === id ? { ...customer, addresses: customer.addresses.filter((address) => address.id !== entry.id) } : customer) }));
          if (typeof edit === "object" && edit?.id === entry.id) setEdit(null);
          setMessage("Address removed.");
        }}>Remove</button></div>
    </article>)}</div> : <p>No addresses saved yet.</p>}
    {edit ? <form className="form-stack address-form" key={edit === "new" ? "new" : edit.id} onSubmit={save}>
      <h2>{edit === "new" ? "Add address" : "Edit address"}</h2><AddressFields address={edit === "new" ? undefined : edit} name={customer.name} />
      <div className="button-row"><button className="action" type="submit">Save address</button><button className="text-button" type="button" onClick={() => { setEdit(null); setMessage(""); }}>Cancel</button></div>
    </form> : <button type="button" className="action" onClick={() => { setEdit("new"); setMessage(""); }}>Add address</button>}
    {message && <p role="status" className="status-note">{message}</p>}
  </AccountLayout>;
}

export function OrdersContent({ orderId }: { orderId?: string }) {
  const data = useDemo();
  const customer = activeCustomer(data);
  if (!customer) return <SignIn returnTo={orderId ? accountOrderHref(orderId) : "/account/orders"} />;
  const orders = data.orders.filter((entry) => entry.customerId === customer.id);

  if (orderId) {
    const order = orders.find((entry) => entry.id === orderId);
    return <AccountLayout title={order ? `Order ${order.id}` : "Order unavailable"} tab="Orders">
      <BackLink href="/account/orders">All orders</BackLink>{order ? <OrderDetails order={order} /> : <Empty title="Order unavailable" />}
    </AccountLayout>;
  }
  return <AccountLayout title="Orders" tab="Orders">
    {orders.length ? <div className="customer-orders">{orders.map((entry) => <Link key={entry.id} href={accountOrderHref(entry.id)}><strong>{entry.id}</strong><span>{dateLabel(entry.createdAt)}</span><span>{entry.status}</span><span>{formatMoney(entry.totals.total)}</span><ArrowRight size={17} aria-hidden /></Link>)}</div> :
      <Empty title="No orders yet"><ActionLink href="/products">Shop tees</ActionLink></Empty>}
  </AccountLayout>;
}

export function OrderDetails({ order }: { order: Order }) {
  const { address } = order;
  return <div className="order-details">
    <section><h2>Order tracking</h2><ol className="tracking-list">
      {statuses.map((status) => {
        const date = order.history[status];
        return <li key={status} data-complete={Boolean(date)} aria-current={status === order.status ? "step" : undefined}><span className="tracking-icon">{date && <Check size={15} aria-hidden />}</span><strong>{status}</strong><span>{date ? dateLabel(date) : "Pending"}</span></li>;
      })}
    </ol></section>
    <section><h2>Items</h2>
      {order.lines.map((line, index) => <div key={index} className="checkout-line"><Image src={line.image} alt="" width={60} height={60} />
        <div><strong>{line.name}</strong><p>{line.colour} / {line.size} × {line.quantity}</p></div><strong>{formatMoney(line.price * line.quantity)}</strong>
      </div>)}
      <PriceSummary totals={order.totals} />
    </section>
    <section><h2>Delivery &amp; payment</h2><p>{address.name}<br />{address.line}<br />{address.city}, {address.state} {address.pin}</p><p>{order.payment}</p></section>
  </div>;
}
