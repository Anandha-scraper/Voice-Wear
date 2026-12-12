import { AdminGate } from "@/components/layout/AdminGate";

export const metadata = { title: "Store admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
