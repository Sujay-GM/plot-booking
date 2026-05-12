"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { sendEnquiry } from "@/lib/services/enquiry";
import toast from "react-hot-toast";

interface Props {
  plotId: string;
  onSuccess?: () => void;
}

export function EnquiryForm({ plotId, onSuccess }: Props) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    const res = await sendEnquiry({ plotId, message: message.trim() });
    setLoading(false);
    if (res.success) {
      toast.success("Enquiry sent successfully!");
      setMessage("");
      onSuccess?.();
    } else {
      toast.error(res.error ?? "Failed to send enquiry");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass rounded-xl p-5">
      <h3 className="text-sm font-medium mb-3" style={{ color: "var(--text-primary)" }}>Send Enquiry</h3>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={4}
        placeholder="Write your message about this plot…"
        className="input-base text-sm resize-none mb-3"
        required
      />
      <button
        type="submit"
        disabled={loading || !message.trim()}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
        style={{ background: "var(--color-brand-500)", color: "white" }}
      >
        {loading ? "Sending…" : <><Send size={14} /> Send Enquiry</>}
      </button>
    </form>
  );
}
