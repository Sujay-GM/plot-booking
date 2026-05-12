"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { LayoutDashboard, MapPin, FileText, Bookmark, ArrowRight } from "lucide-react";
import { getPlots } from "@/lib/services/plots";
import { getMyEnquiries, getShortlist } from "@/lib/services/enquiry";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState({ plots: 0, enquiries: 0, shortlisted: 0 });

  useEffect(() => {
    Promise.all([getPlots(), getMyEnquiries(), getShortlist()]).then(([p, e, s]) => {
      setStats({ plots: p.data?.length ?? 0, enquiries: e.data?.length ?? 0, shortlisted: s.data?.length ?? 0 });
    });
  }, []);

  const statCards = [
    { label: "Available Plots", value: stats.plots, icon: MapPin, color: "var(--color-brand-400)", href: "/plots" },
    { label: "My Enquiries", value: stats.enquiries, icon: FileText, color: "#60a5fa", href: "/enquiries" },
    { label: "Shortlisted", value: stats.shortlisted, icon: Bookmark, color: "#34d399", href: "/shortlist" },
  ];

  const quickLinks = [
    { href: "/plots", label: "Browse Plots", desc: "Discover plots across all cities", icon: MapPin },
    { href: "/shortlist", label: "My Shortlist", desc: "View your saved plots", icon: Bookmark },
    { href: "/enquiries", label: "Enquiry History", desc: "Track your enquiry status", icon: FileText },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-10 animate-slide-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(217,114,28,0.15)" }}>
            <LayoutDashboard size={18} style={{ color: "var(--color-brand-400)" }} />
          </div>
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Dashboard</span>
        </div>
        <h1 className="text-4xl font-light" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
          Welcome back, <em style={{ color: "var(--color-brand-400)" }}>{user?.companyName ?? "there"}</em>
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>Here&apos;s an overview of your activity.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {statCards.map((card, i) => (
          <Link key={card.label} href={card.href}
            className="glass rounded-xl p-6 animate-slide-up transition-all hover:border-opacity-20 group"
            style={{ animationDelay: `${i * 80}ms`, opacity: 0 }}>
            <div className="flex items-start justify-between mb-4">
              <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{card.label}</span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${card.color}18` }}>
                <card.icon size={16} style={{ color: card.color }} />
              </div>
            </div>
            <p className="text-3xl font-light mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>{card.value}</p>
            <span className="text-xs flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: card.color }}>View all <ArrowRight size={11} /></span>
          </Link>
        ))}
      </div>

      <h2 className="text-sm font-medium mb-4" style={{ color: "var(--text-secondary)" }}>Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickLinks.map(({ href, label, desc, icon: Icon }) => (
          <Link key={href} href={href} className="glass rounded-xl p-5 flex items-start gap-4 transition-all hover:border-opacity-20 group">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "rgba(217,114,28,0.1)" }}>
              <Icon size={16} style={{ color: "var(--color-brand-400)" }} />
            </div>
            <div>
              <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-primary)" }}>{label}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>{desc}</p>
            </div>
            <ArrowRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" style={{ color: "var(--color-brand-400)" }} />
          </Link>
        ))}
      </div>
    </div>
  );
}
