"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, LogOut, User, LayoutDashboard, ShieldCheck, Bookmark, FileText } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import clsx from "clsx";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["BUSINESS", "ADMIN"] },
  { href: "/plots", label: "Plots", icon: MapPin, roles: ["BUSINESS", "ADMIN"] },
  { href: "/shortlist", label: "Shortlist", icon: Bookmark, roles: ["BUSINESS"] },
  { href: "/enquiries", label: "Enquiries", icon: FileText, roles: ["BUSINESS"] },
  { href: "/admin", label: "Admin", icon: ShieldCheck, roles: ["ADMIN"] },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, role, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b"
      style={{ background: "rgba(10,17,32,0.85)", backdropFilter: "blur(12px)", borderColor: "rgba(255,255,255,0.06)" }}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
            style={{ background: "var(--color-brand-500)" }}>
            <MapPin size={15} className="text-white" />
          </div>
          <span className="text-base font-medium" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
            Plots Platform
          </span>
        </Link>

        {isAuthenticated && (
          <nav className="hidden md:flex items-center gap-1">
            {navItems.filter((item) => item.roles.includes(role ?? "")).map((item) => (
              <Link key={item.href} href={item.href}
                className={clsx("flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors")}
                style={{
                  background: pathname.startsWith(item.href) ? "rgba(217,114,28,0.15)" : "transparent",
                  color: pathname.startsWith(item.href) ? "var(--color-brand-300)" : "var(--text-secondary)",
                }}>
                <item.icon size={15} />{item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}>
                <User size={14} style={{ color: "var(--color-brand-400)" }} />
                <span className="max-w-[120px] truncate">{user?.companyName}</span>
                <span className="text-xs px-1.5 py-0.5 rounded"
                  style={{ background: role === "ADMIN" ? "rgba(167,139,250,0.15)" : "rgba(217,114,28,0.15)", color: role === "ADMIN" ? "#c4b5fd" : "var(--color-brand-300)" }}>
                  {role}
                </span>
              </div>
              <button onClick={logout} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors"
                style={{ color: "var(--text-secondary)" }}>
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm transition-colors px-3 py-2 rounded-lg" style={{ color: "var(--text-secondary)" }}>Sign in</Link>
              <Link href="/register" className="btn-primary text-sm px-4 py-2">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
