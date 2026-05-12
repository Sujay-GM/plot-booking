"use client";
import { useState, useEffect } from "react";
import { FileText, Calendar, MapPin } from "lucide-react";
import { getMyEnquiries } from "@/lib/services/enquiry";
import { EnquiryStatusBadge } from "@/components/enquiry/EnquiryStatusBadge";
import { PageLoader } from "@/components/ui/LoadingSpinner";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import type { Enquiry } from "@/types";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true); setError(null);
    const res = await getMyEnquiries();
    setLoading(false);
    if (!res.success) { setError(res.error ?? "Failed"); return; }
    setEnquiries(res.data);
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(96,165,250,0.15)" }}>
            <FileText size={18} style={{ color: "#60a5fa" }} />
          </div>
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Enquiries</span>
        </div>
        <h1 className="text-4xl font-light" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
          My <em style={{ color: "#60a5fa" }}>Enquiries</em>
        </h1>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorFallback message={error} onRetry={load} /> :
        enquiries.length === 0 ? (
          <div className="glass rounded-xl p-12 text-center">
            <FileText size={40} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No enquiries yet. Browse plots to send one.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {enquiries.map((enq) => (
              <div key={enq.id} className="glass rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <EnquiryStatusBadge status={enq.status} />
                      <div className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
                        <Calendar size={11} />{timeAgo(enq.createdAt)}
                      </div>
                    </div>
                    {enq.plot && (
                      <Link href={`/plots/${enq.plotId}`} className="flex items-center gap-1 text-sm hover:underline"
                        style={{ color: "var(--color-brand-300)" }}>
                        <MapPin size={12} />{enq.plot.title ?? enq.plotId}
                      </Link>
                    )}
                  </div>
                </div>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{enq.message}</p>
                {enq.remarks && (
                  <div className="mt-3 rounded-lg px-3 py-2 text-xs italic" style={{ background: "rgba(255,255,255,0.03)", color: "var(--text-muted)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    Admin remark: {enq.remarks}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
