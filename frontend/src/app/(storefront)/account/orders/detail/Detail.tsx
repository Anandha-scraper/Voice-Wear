"use client";

import { useSearchParams } from "next/navigation";
import { OrdersContent } from "@/features/account/parts/AccountContent";

export function Detail() {
  const orderId = useSearchParams().get("id");
  if (!orderId) return <p className="site-width content-section">Order tracking unavailable.</p>;
  return <OrdersContent orderId={orderId} />;
}
