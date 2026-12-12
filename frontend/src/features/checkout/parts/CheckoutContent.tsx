"use client";

import { accountOrderHref } from "@/lib/demo/routes";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { PriceSummary } from "@/features/cart/parts/CartContent";
import { ActionLink, BackLink, Empty, PageTitle } from "@/features/storefront/ui";
import { productImages } from "@/lib/demo/catalog";
import { bagLines, checkoutTotals, type Payment } from "@/lib/demo/orders";
import { activeCustomer, placeOrder, useDemo } from "@/lib/demo/store";
import { formatMoney } from "@/lib/format-money";
import { AddressFields, addressFromForm, addressValid } from "./AddressFields";

export function CheckoutContent() {
  const data = useDemo();
  const router = useRouter();
  const customer = activeCustomer(data);
  const [chosenAddress, setAddress] = useState("");
  const [coupon, setCoupon] = useState("");
  const [code, setCode] = useState("");
  const [promoFeedback, setPromoFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const processing = useRef(false);
  const address = customer?.addresses.find((entry) => entry.id === chosenAddress);
  const lines = bagLines(data.products, data.bag);
  const invalid = lines.some(({ product, variant, quantity }) => !product.active || variant.stock < quantity);
  const discount = data.discounts.find((entry) => entry.code === code && entry.active);
  const totals = checkoutTotals(lines, discount);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing.current) return;
    const form = new FormData(event.currentTarget);
    const delivery = addressFromForm(form);
    if (!addressValid(delivery)) { setMessage("Enter a complete delivery address and a valid phone number."); return; }
    const sameAddress = address && (["name", "phone", "line", "city", "state", "pin"] as const).every((key) => address[key] === delivery[key]);
    processing.current = true;
    setPending(true);
    setMessage("");
    try {
      const result = await placeOrder({
        address: sameAddress ? address : delivery, email: String(form.get("email")), payment: form.get("payment") as Payment, expected: totals,
        code, saveAddress: !!form.get("saveAddress"),
      });
      if ("order" in result) { router.replace("/checkout/confirmation"); return; }
      setMessage(result.error);
    } catch {
      setMessage("The demo couldn’t save your order. Try again.");
    }
    processing.current = false;
    setPending(false);
  }

  function applyDiscount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const candidate = coupon.trim().toUpperCase();
    if (!data.discounts.some((entry) => entry.code === candidate && entry.active)) { setPromoFeedback("That discount code is unavailable."); return; }
    setCode(candidate);
    setPromoFeedback("");
  }

  return <div className="site-width content-section">
    <BackLink href="/cart">Shopping bag</BackLink><PageTitle title="Checkout"><p>Demo checkout. You won’t be charged.</p></PageTitle>
    {!lines.length ? <Empty title={pending ? "Opening confirmation…" : "Your bag is empty"}>{!pending && <ActionLink href="/products">Shop tees</ActionLink>}</Empty> :
      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={submit}>
          <section><h2>Contact</h2>
            {!customer && <p className="muted">Checking out as a guest. <Link href="/account?next=checkout">Sign in to use a saved address</Link>.</p>}
            <label>Email<input key={customer?.id ?? "guest"} name="email" type="email" autoComplete="email" required maxLength={160} defaultValue={customer?.email} /></label>
          </section>
          <section><h2>Delivery address</h2>
            {!!customer?.addresses.length && <label>Saved address<select value={chosenAddress} onChange={(event) => setAddress(event.target.value)}>
              <option value="">Enter a new address</option>{customer.addresses.map((entry) => <option key={entry.id} value={entry.id}>{entry.line}, {entry.city}</option>)}
            </select></label>}
            <AddressFields key={address?.id ?? customer?.id ?? "guest"} address={address} name={customer?.name} />
            {customer && <label className="check-field"><input name="saveAddress" type="checkbox" /> Save this address to my account</label>}
          </section>
          <section><h2>Payment method</h2>
            <label className="radio-choice"><input type="radio" name="payment" value="Demo UPI" defaultChecked /> <span>Demo UPI <small>Simulate a payment confirmation</small></span></label>
            <label className="radio-choice"><input type="radio" name="payment" value="Cash on delivery" /> <span>Cash on delivery <small>Simulate payment at delivery</small></span></label>
          </section>
          {invalid && <p className="form-message"><Link href="/cart">Update unavailable items in your bag</Link> to continue.</p>}
          {message && <p role="alert" className="form-message">{message}</p>}
          <button type="submit" className="action" disabled={pending || invalid}>{pending ? "Placing order…" : "Place demo order"}<ArrowRight aria-hidden size={18} /></button>
        </form>
        <aside className="cart-summary checkout-summary"><h2>Order summary</h2>
          {lines.map(({ product, variant, quantity }) => <div className="checkout-line" key={variant.id}>
            <Image src={productImages(product, variant.colour)[0]} alt="" width={58} height={56} />
            <div><strong>{product.name}</strong><p>{variant.colour} / {variant.size} × {quantity}</p></div><strong>{formatMoney(product.price * quantity)}</strong>
          </div>)}
          <form className="coupon-form" onSubmit={applyDiscount}>
            <label>Discount code<input name="discount" placeholder="VOICE10" value={coupon} onChange={(event) => setCoupon(event.target.value)} /></label>
            <button type="submit" className="action action-outline">Apply</button>
          </form>
          {promoFeedback && <p className="form-message" role="status">{promoFeedback}</p>}
          {discount && <p className="discount-feedback" role="status">{discount.code} applied <button className="text-button" type="button" onClick={() => { setCode(""); setCoupon(""); setPromoFeedback(""); }}>Remove</button></p>}
          <PriceSummary totals={totals} />
        </aside>
      </div>}
  </div>;
}

export function ConfirmationContent() {
  const data = useDemo();
  const order = data.orders.find((entry) => entry.id === data.confirmationId && (!entry.customerId || entry.customerId === data.customerId));
  return <div className="site-width content-section confirm-page">
    {order ? <>
      <span className="confirmation-icon"><Check size={30} aria-hidden /></span><PageTitle title="Order confirmed"><p>{order.id} · {formatMoney(order.totals.total)}</p></PageTitle>
      <p>Your demo order is in. {order.customerId ? "Follow its progress from your account." : "Keep your order number for your records."}</p>
      <div className="confirmation-actions">{order.customerId && <ActionLink href={accountOrderHref(order.id)}>Track order</ActionLink>}<ActionLink href="/products" outline>Continue shopping</ActionLink></div>
    </> : <Empty title="No recent order"><ActionLink href="/products">Continue shopping</ActionLink></Empty>}
  </div>;
}
