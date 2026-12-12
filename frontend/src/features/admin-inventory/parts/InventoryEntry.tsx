"use client";

import { useSearchParams } from "next/navigation";
import { InventoryContent } from "./InventoryContent";

export function InventoryEntry() {
  const stock = useSearchParams().get("stock");
  const filter = stock === "low" || stock === "out" ? stock : "";
  return <InventoryContent key={filter} initialFilter={filter} />;
}
