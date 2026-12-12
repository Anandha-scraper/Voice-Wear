import { Suspense } from "react";
import { InventoryEntry } from "@/features/admin-inventory/parts/InventoryEntry";

export default function Page() {
  return <Suspense fallback={<p>Loading inventory…</p>}><InventoryEntry /></Suspense>;
}
