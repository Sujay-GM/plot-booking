import type { EnquiryStatus } from "@/types";
import { enquiryStatusColor } from "@/lib/utils";

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const { bg, text } = enquiryStatusColor(status);
  return (
    <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: bg, color: text }}>
      {status.replace("_", " ")}
    </span>
  );
}
