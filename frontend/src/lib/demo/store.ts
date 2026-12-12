"use client";

import { useSyncExternalStore } from "react";
import {
  initialCategories, initialCollections, initialContent, initialProducts,
  type Category, type Collection, type Content, type Discount, type Product,
} from "./catalog";
import {
  bagLines, checkoutTotals, findVariant, initialCustomers, initialDiscounts, initialOrders, snapshotLines, statuses,
  type Address, type BagItem, type Customer, type Order, type OrderStatus, type Payment, type Totals,
} from "./orders";

export type DemoState = {
  products: Product[]; collections: Collection[]; categories: Category[]; discounts: Discount[];
  content: Content; customers: Customer[]; orders: Order[]; bag: BagItem[]; wishlist: string[];
  customerId: string | null; confirmationId: string | null;
  adminSignedIn: boolean;
};

const initial: DemoState = {
  products: initialProducts, collections: initialCollections, categories: initialCategories,
  discounts: initialDiscounts, content: initialContent, customers: initialCustomers, orders: initialOrders,
  bag: [], wishlist: [], customerId: null, confirmationId: null, adminSignedIn: false,
};

const storageKey = "voicewear.demo.v1";
let state = initial;
let lastRaw: string | null | undefined;
const subscribers = new Set<() => void>();

function read() {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw !== lastRaw) {
      const parsed: Partial<DemoState> | null = raw ? JSON.parse(raw) : null;
      state = parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders) ? { ...initial, ...parsed } : initial;
      lastRaw = raw;
    }
  } catch { /* Keep the in-memory demo working when storage is unavailable. */ }
  return state;
}

function publish() { subscribers.forEach((notify) => notify()); }
function handleStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) publish();
}
function subscribe(notify: () => void) {
  if (!subscribers.size) window.addEventListener("storage", handleStorage);
  subscribers.add(notify);
  return () => {
    subscribers.delete(notify);
    if (!subscribers.size) window.removeEventListener("storage", handleStorage);
  };
}

export function useDemo() {
  return useSyncExternalStore(subscribe, read, () => initial);
}

export function updateDemo(update: (current: DemoState) => DemoState) {
  const current = read();
  const next = update(current);
  if (next === current) return;
  state = next;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(storageKey, raw);
    lastRaw = raw;
  } catch { /* Changes remain available in memory for this tab. */ }
  publish();
}

export function activeCustomer(data: DemoState) {
  return data.customers.find((entry) => entry.id === data.customerId);
}

export function toggleWishlist(id: string) {
  updateDemo((data) => ({
    ...data, wishlist: data.wishlist.includes(id) ? data.wishlist.filter((entry) => entry !== id) : [...data.wishlist, id],
  }));
}

export function setBagQuantity(variantId: string, quantity: number) {
  let message = "";
  updateDemo((data) => {
    if (quantity <= 0) return { ...data, bag: data.bag.filter((line) => line.variantId !== variantId) };
    const match = findVariant(data.products, variantId);
    if (!match?.product.active || match.variant.stock < quantity) {
      message = match?.product.active && match.variant.stock ? `Only ${match.variant.stock} left in this size.` : "This option is unavailable.";
      return data;
    }
    const line = { variantId, quantity };
    const bag = data.bag.some((entry) => entry.variantId === variantId)
      ? data.bag.map((entry) => entry.variantId === variantId ? line : entry)
      : [...data.bag, line];
    return { ...data, bag };
  });
  return message;
}

export function addToBag(variantId: string, quantity: number) {
  const existing = read().bag.find((line) => line.variantId === variantId)?.quantity ?? 0;
  return setBagQuantity(variantId, existing + quantity);
}

export const demoAdminEmail = "admin@voicewear.com";

export function isDemoAdminEmail(email: string) {
  return email.trim().toLowerCase() === demoAdminEmail;
}

export function endAdminSession() {
  updateDemo((data) => ({ ...data, adminSignedIn: false }));
}

export function startSession(email: string, name?: string) {
  const normalized = email.trim().toLowerCase();
  if (isDemoAdminEmail(normalized)) {
    if (name !== undefined) return "Use Sign in for the demo admin email.";
    updateDemo((data) => ({ ...data, adminSignedIn: true, customerId: null }));
    return "";
  }
  let message = "";
  updateDemo((data) => {
    const existing = data.customers.find((entry) => entry.email === normalized);
    if (name && existing) message = "This email already has a demo account. Sign in instead.";
    if (!name && !existing) message = "We couldn’t find that demo account. Create one or use aarav@example.com.";
    if (message) return data;
    if (existing) return { ...data, customerId: existing.id, adminSignedIn: false };
    const customer = { id: crypto.randomUUID(), name: name!.trim(), email: normalized, addresses: [] };
    return { ...data, customerId: customer.id, adminSignedIn: false, customers: [...data.customers, customer] };
  });
  return message;
}

type OrderInput = { address: Address; email: string; payment: Payment; code: string; expected: Totals; saveAddress: boolean };
type OrderResult = { order: Order } | { error: string };

function createOrder(input: OrderInput): OrderResult {
  let result: OrderResult = { error: "We couldn’t place your demo order. Please try again." };
  updateDemo((data) => {
    const lines = bagLines(data.products, data.bag);
    if (!data.bag.length) {
      result = { error: "Your bag is empty." };
      return data;
    }
    if (lines.length !== data.bag.length || lines.some(({ product, variant, quantity }) => !product.active || variant.stock < quantity)) {
      result = { error: "An item in your bag is no longer available in that quantity. Update your bag to continue." };
      return data;
    }
    const discount = data.discounts.find((entry) => entry.code === input.code && entry.active);
    const totals = checkoutTotals(lines, discount);
    if ((Object.keys(totals) as (keyof Totals)[]).some((key) => totals[key] !== input.expected[key])) {
      result = { error: "The total changed. Review the updated breakdown before placing your order." };
      return data;
    }
    const createdAt = new Date().toISOString();
    const number = Math.max(1000, ...data.orders.map((order) => Number(order.id.slice(3)))) + 1;
    const order: Order = {
      id: `VW-${number}`, customerId: data.customerId, email: input.email.trim().toLowerCase(),
      address: input.address, payment: input.payment, createdAt, status: "Confirmed", history: { Confirmed: createdAt },
      lines: snapshotLines(lines), totals,
    };
    const deductions = new Map(data.bag.map((line) => [line.variantId, line.quantity]));
    const products = data.products.map((product) => {
      if (!product.variants.some((variant) => deductions.has(variant.id))) return product;
      return { ...product, variants: product.variants.map((variant) => ({ ...variant, stock: variant.stock - (deductions.get(variant.id) ?? 0) })) };
    });
    const customers = input.saveAddress && data.customerId ? data.customers.map((customer) =>
      customer.id === data.customerId && !customer.addresses.some((entry) => entry.id === input.address.id)
        ? { ...customer, addresses: [...customer.addresses, input.address] } : customer) : data.customers;
    result = { order };
    return { ...data, products, customers, bag: [], orders: [order, ...data.orders], confirmationId: order.id };
  });
  return result;
}

export function placeOrder(input: OrderInput): Promise<OrderResult> {
  return navigator.locks
    ? navigator.locks.request(storageKey, () => createOrder(input))
    : Promise.resolve(createOrder(input));
}

export function advanceOrder(id: string, status: OrderStatus) {
  updateDemo((data) => ({
    ...data,
    orders: data.orders.map((order) => {
      if (order.id !== id || statuses.indexOf(status) !== statuses.indexOf(order.status) + 1) return order;
      return { ...order, status, history: { ...order.history, [status]: new Date().toISOString() } };
    }),
  }));
}
