"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { endAdminSession, useDemo } from "@/lib/demo/store";
import { AdminSidebar } from "./AdminSidebar";

const subscribe = () => () => undefined;

export function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const data = useDemo();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    if (!ready || data.adminSignedIn) return;
    router.replace(data.customerId ? "/account" : "/account?next=admin");
  }, [data.adminSignedIn, data.customerId, ready, router]);

  if (!ready || !data.adminSignedIn) {
    return <main className="site-width content-section"><p role="status">Checking demo admin session…</p></main>;
  }

  return <div className="admin-shell">
    <a className="skip-link" href="#admin-main">Skip to content</a>
    <AdminSidebar />
    <div className="admin-workspace">
      <header className="admin-topbar">
        <span>Store admin</span>
        <div className="button-row">
          <span className="admin-demo"><span className="status-dot" /> Browser demo</span>
          <button type="button" className="text-button" onClick={endAdminSession}>Sign out</button>
        </div>
      </header>
      <main id="admin-main" className="admin-main">{children}</main>
    </div>
  </div>;
}
