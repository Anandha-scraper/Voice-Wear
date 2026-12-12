import type { Discount, Product, Variant } from "./catalog";
import { image, productImages } from "./catalog";

export type Address = { id: string; name: string; phone: string; line: string; city: string; state: string; pin: string };
export type Customer = { id: string; name: string; email: string; addresses: Address[] };
export type BagItem = { variantId: string; quantity: number };
export type BagLine = BagItem & { product: Product; variant: Variant };
export const statuses = ["Confirmed", "Packed", "Shipped", "Delivered"] as const;
export type OrderStatus = typeof statuses[number];
export type Payment = "Demo UPI" | "Cash on delivery";
export type OrderLine = { name: string; colour: string; size: string; quantity: number; price: number; image: string };
export type Totals = { subtotal: number; delivery: number; discount: number; total: number };
export type Order = {
  id: string; customerId: string | null; email: string; address: Address; payment: Payment; createdAt: string;
  status: OrderStatus; history: Partial<Record<OrderStatus, string>>; lines: OrderLine[]; totals: Totals;
};
export const freeDelivery = 149900;
export const deliveryFee = 7900;
export const demoAddress: Address = { id: "demo-home", name: "Aarav Mehta", phone: "9000000000", line: "12 Demo Lane, Indiranagar", city: "Bengaluru", state: "Karnataka", pin: "560038" };
export const initialCustomers: Customer[] = [
  { id: "aarav", name: "Aarav Mehta", email: "aarav@example.com", addresses: [demoAddress] },
  { id: "diya", name: "Diya Rao", email: "diya@example.com", addresses: [] },
  { id: "kabir", name: "Kabir Shah", email: "kabir@example.com", addresses: [] },
];

export const initialDiscounts: Discount[] = [{ code: "VOICE10", percent: 10, active: true }];

export const initialOrders: Order[] = [
  { id: "VW-1003", customerId: "diya", email: "diya@example.com", address: { ...demoAddress, name: "Diya Rao" }, payment: "Demo UPI", createdAt: "2026-12-11T09:00:00Z", status: "Confirmed", history: { Confirmed: "2026-12-11T09:00:00Z" }, lines: [{ name: "Resilient Tee", colour: "Burgundy", size: "M", quantity: 1, price: 79900, image: image("resilient-front") }], totals: { subtotal: 79900, delivery: 7900, discount: 0, total: 87800 } },
  { id: "VW-1002", customerId: "aarav", email: "aarav@example.com", address: demoAddress, payment: "Demo UPI", createdAt: "2026-12-07T09:00:00Z", status: "Shipped", history: { Confirmed: "2026-12-07T09:00:00Z", Packed: "2026-12-08T09:00:00Z", Shipped: "2026-12-09T09:00:00Z" }, lines: [{ name: "Consistency Tee", colour: "Black", size: "L", quantity: 2, price: 79900, image: image("consistency-front") }], totals: { subtotal: 159800, delivery: 0, discount: 0, total: 159800 } },
  { id: "VW-1001", customerId: "kabir", email: "kabir@example.com", address: { ...demoAddress, name: "Kabir Shah" }, payment: "Cash on delivery", createdAt: "2026-12-01T09:00:00Z", status: "Delivered", history: { Confirmed: "2026-12-01T09:00:00Z", Packed: "2026-12-02T09:00:00Z", Shipped: "2026-12-03T09:00:00Z", Delivered: "2026-12-05T09:00:00Z" }, lines: [{ name: "Intrinsic Tee", colour: "Ivory", size: "M", quantity: 1, price: 79900, image: image("intrinsic-front") }], totals: { subtotal: 79900, delivery: 7900, discount: 0, total: 87800 } },
];

export function findVariant(products: Product[], id: string) {
  for (const product of products) {
    const variant = product.variants.find((entry) => entry.id === id);
    if (variant) return { product, variant };
  }
}

export function bagLines(products: Product[], bag: BagItem[]): BagLine[] {
  return bag.flatMap((item) => {
    const match = findVariant(products, item.variantId);
    return match ? [{ ...item, ...match }] : [];
  });
}

export function checkoutTotals(lines: BagLine[], discount?: Discount): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const delivery = subtotal > 0 && subtotal < freeDelivery ? deliveryFee : 0;
  const savings = discount?.active ? Math.round(subtotal * discount.percent / 100) : 0;
  return { subtotal, delivery, discount: savings, total: subtotal + delivery - savings };
}

export function snapshotLines(lines: BagLine[]): OrderLine[] {
  return lines.map(({ product, variant, quantity }) => ({
    name: product.name, colour: variant.colour, size: variant.size,
    quantity, price: product.price, image: productImages(product, variant.colour)[0],
  }));
}

export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
}
