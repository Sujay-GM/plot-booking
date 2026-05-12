"use client";

import { Navbar } from "./Navbar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--surface-0)" }}>
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
