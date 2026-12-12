import { initialOrders } from "@/lib/demo/orders";
import { OrdersContent } from "@/features/account/parts/AccountContent";
export const metadata = { title: "Order tracking" };
export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  return <OrdersContent orderId={(await params).orderId} />;
}

export function generateStaticParams() { return initialOrders.map((entry) => ({ orderId: entry.id })); }
