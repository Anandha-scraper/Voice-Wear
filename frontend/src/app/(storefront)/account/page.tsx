import { Suspense } from "react";
import { AccountEntry } from "@/features/account/parts/AccountContent";

export const metadata = { title: "My account" };

export default function Page() {
  return <Suspense fallback={<p className="site-width content-section">Loading account…</p>}><AccountEntry /></Suspense>;
}
