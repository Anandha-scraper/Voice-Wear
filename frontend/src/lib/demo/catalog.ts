export const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const colours: Record<string, string> = {
  Ivory: "#e4ded1", Black: "#191919", Burgundy: "#4e232e", Charcoal: "#494949",
  Sage: "#90917b", Bone: "#ddd3bc", Oat: "#c7b79c", Olive: "#606044",
  Forest: "#323f35", Ink: "#222b3a", Clay: "#8d493f",
};

export type Variant = { id: string; colour: string; size: string; stock: number };
export type ProductImages = Record<string, [front: string, back: string]>;
export type Product = {
  id: string; slug: string; name: string; description: string; categoryId: string;
  collectionId: string; price: number; active: boolean; images: ProductImages; variants: Variant[];
};
export type Collection = { id: string; slug: string; name: string; drop: string; description: string; image: string; featuredIds: string[] };
export type Category = { id: string; name: string };
export type Discount = { code: string; percent: number; active: boolean };
export type Content = {
  heroTitle: string; heroText: string; customTitle: string; customText: string; story: string;
  contact: string; shipping: string; faq: string;
};

export const image = (name: string) => `/images/${name}.webp`;

export const initialCollections: Collection[] = [
  { id: "drop-01", slug: "discipline", name: "Discipline", drop: "Drop 01", description: "A collection for the ones who show up, consistently.", image: image("campaign"), featuredIds: ["intrinsic", "consistency", "resilient"] },
  { id: "drop-02", slug: "off-duty", name: "Off Duty", drop: "Drop 02", description: "Heavyweight layers for the hours that belong to you.", image: image("campaign-off-duty"), featuredIds: ["washed-form", "heavyweight", "after-hours"] },
];

export const initialCategories: Category[] = [
  { id: "graphics", name: "Graphic Tees" },
  { id: "essentials", name: "Essential Tees" },
];

export const initialContent: Content = {
  heroTitle: "Wear\nyour\nvoice.",
  heroText: "Streetwear that speaks your style.",
  customTitle: "Your design.\nYour T-shirt.",
  customText: "Your artwork on a heavyweight VOICEWEAR tee. Custom printing is coming soon.",
  story: "VOICEWEAR starts with a simple idea: what you wear can speak before you do. We make oversized tees with a deliberate fit, a heavyweight feel, and graphics that hold their own. Discipline, our first drop, is for the ones who keep showing up.",
  contact: "Questions about fit, drops, or your order? Send the details below.",
  shipping: "Standard delivery in this demo is ₹79 and free on orders of ₹1,499 or more. The demo delivery estimate is 3–7 business days in India. For return and exchange questions, use the contact form and include your order number.",
  faq: "How do your tees fit?|Our tees are cut oversized, with a dropped shoulder and a relaxed body. Use the garment measurements on each product page.\nCan I order a custom tee?|Custom printing is coming soon. The Customize page has the details.\nWhere can I track my order?|Open Orders in your account and select an order to see its status.\nIs this a live store?|This is a shopping demo. Orders and payments are simulated.",
};

const graphics = [
  ["intrinsic", "Intrinsic Tee", "Ivory", "Sage", 799, "A monochrome mountain print on a warm ivory oversized tee."],
  ["consistency", "Consistency Tee", "Black", "Ivory", 799, "A heavyweight tee with a simple reminder across the chest: consistency wins."],
  ["resilient", "Resilient Tee", "Burgundy", "Black", 799, "Fine-line horse artwork on deep burgundy cotton."],
  ["concrete", "Concrete Study Tee", "Charcoal", "Bone", 899, "An abstract print drawn from the textures of the city."],
] as const;
const essentials = [
  ["heavyweight", "Heavyweight Tee", "Black", 699, "A clean black crewneck with a dropped shoulder."],
  ["washed-form", "Washed Form Tee", "Charcoal", 849, "A stonewashed finish with an easy, boxy drape."],
  ["daybreak", "Daybreak Tee", "Oat", 749, "A natural oat tone with a soft, substantial hand."],
  ["utility", "Utility Tee", "Olive", 749, "Muted olive cotton and a roomy cut for everyday wear."],
  ["still", "Still Signal Tee", "Bone", 899, "An off-white tee with a compact chest emblem."],
  ["terrain", "Terrain Tee", "Forest", 899, "Forest cotton with a subtle tonal graphic."],
  ["after-hours", "After Hours Tee", "Ink", 949, "An ink-blue cotton tee with a minimal cream graphic."],
  ["low-line", "Low Line Tee", "Clay", 899, "A washed clay tee with a small geometric chest mark."],
] as const;

export function makeVariants(id: string, palette: string[], position = 0): Variant[] {
  return palette.flatMap((colour, colourIndex) => sizes.map((size, sizeIndex) => ({
    id: `${id}-${colour.toLowerCase()}-${size.toLowerCase()}`,
    colour, size, stock: (position + sizeIndex + colourIndex) % 7 === 5 ? 0 : 4 + (position + sizeIndex * 3) % 15,
  })));
}

export const initialProducts: Product[] = [
  ...graphics.map(([id, name, colour, alt, price, description], index): Product => ({
    id, slug: id, name, categoryId: "graphics", collectionId: "drop-01", price: price * 100, description, active: true,
    images: { [colour]: [image(`${id}-front`), image(`${id}-back`)], [alt]: [image(`${id}-alt`), image(`${id}-alt-back`)] },
    variants: makeVariants(id, [colour, alt], index),
  })),
  ...essentials.map(([id, name, colour, price, description], index): Product => ({
    id, slug: id, name, categoryId: index < 4 ? "essentials" : "graphics", collectionId: "drop-02",
    price: price * 100, description, active: true,
    images: { [colour]: [image(`${id}-front`), image(`${id}-back`)] },
    variants: makeVariants(id, [colour], index + 4),
  })),
];

export function productImages(product: Product, colour?: string) {
  return (colour && product.images[colour]) || Object.values(product.images)[0] || [image("custom"), image("custom")];
}

export function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
