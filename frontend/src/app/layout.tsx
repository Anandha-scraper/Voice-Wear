import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource/archivo-black/latin-400.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "VOICEWEAR — Wear Your Voice", template: "%s | VOICEWEAR" },
  description: "Independent streetwear. Oversized tees, heavyweight cotton, and graphics that hold their own.",
  icons: { icon: "/brand/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
