"use client";

import { useSearchParams } from "next/navigation";
import { OrdersContent } from "@/features/admin-orders/parts/OrdersContent";

export function Detail() {
  const orderId = useSearchParams().get("id");
  if (!orderId) return <p className="site-width content-section">Order details unavailable.</p>;
  return <OrdersContent orderId={orderId} />;
}
