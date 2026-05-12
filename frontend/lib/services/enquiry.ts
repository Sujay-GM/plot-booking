import { enquiryApi, safeCall } from "@/lib/api";
import type { Enquiry, CreateEnquiryPayload, UpdateEnquiryPayload, ApiResponse, Shortlist } from "@/types";

function normalizeEnquiry(raw: Record<string, unknown>): Enquiry {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    plotId: String(raw.plotId ?? raw.plot_id ?? ""),
    userId: String(raw.userId ?? raw.user_id ?? ""),
    plot: raw.plot as Enquiry["plot"],
    user: raw.user as Enquiry["user"],
    message: String(raw.message ?? ""),
    status: (raw.status as Enquiry["status"]) ?? "NEW",
    remarks: String(raw.remarks ?? ""),
    contactedAt: raw.contactedAt ? String(raw.contactedAt) : undefined,
    createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? new Date().toISOString()),
  };
}

function normalizeEnquiries(raw: unknown): Enquiry[] {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : ((raw as Record<string, unknown>).enquiries as unknown[] ?? []);
  return (arr as Record<string, unknown>[]).map(normalizeEnquiry);
}

export async function sendEnquiry(payload: CreateEnquiryPayload): Promise<ApiResponse<Enquiry | null>> {
  const res = await safeCall<unknown>(enquiryApi.post("/enquiries", payload));
  if (!res.success) return { ...res, data: null };
  const d = res.data as Record<string, unknown>;
  return { ...res, data: normalizeEnquiry((d.enquiry as Record<string, unknown>) ?? d) };
}

export async function getMyEnquiries(): Promise<ApiResponse<Enquiry[]>> {
  const res = await safeCall<unknown>(enquiryApi.get("/enquiries/my"));
  if (!res.success) return { ...res, data: [] };
  return { ...res, data: normalizeEnquiries(res.data) };
}

export async function getAllEnquiries(): Promise<ApiResponse<Enquiry[]>> {
  const res = await safeCall<unknown>(enquiryApi.get("/enquiries"));
  if (!res.success) return { ...res, data: [] };
  return { ...res, data: normalizeEnquiries(res.data) };
}

export async function updateEnquiry(id: string, payload: UpdateEnquiryPayload): Promise<ApiResponse<Enquiry | null>> {
  const res = await safeCall<unknown>(enquiryApi.patch(`/enquiries/${id}`, payload));
  if (!res.success) return { ...res, data: null };
  const d = res.data as Record<string, unknown>;
  return { ...res, data: normalizeEnquiry((d.enquiry as Record<string, unknown>) ?? d) };
}

// ─── Shortlist ──────────────────────────────────────────────────────────────

function normalizeShortlist(raw: Record<string, unknown>): Shortlist {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    plotId: String(raw.plotId ?? raw.plot_id ?? ""),
    userId: String(raw.userId ?? raw.user_id ?? ""),
    plot: raw.plot as Shortlist["plot"],
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

export async function getShortlist(): Promise<ApiResponse<Shortlist[]>> {
  const res = await safeCall<unknown>(enquiryApi.get("/shortlist"));
  if (!res.success) return { ...res, data: [] };
  const arr = Array.isArray(res.data) ? res.data : ((res.data as Record<string, unknown>).shortlist as unknown[] ?? []);
  return { ...res, data: (arr as Record<string, unknown>[]).map(normalizeShortlist) };
}

export async function addToShortlist(plotId: string): Promise<ApiResponse<Shortlist | null>> {
  const res = await safeCall<unknown>(enquiryApi.post("/shortlist", { plotId }));
  if (!res.success) return { ...res, data: null };
  const d = res.data as Record<string, unknown>;
  return { ...res, data: normalizeShortlist((d.shortlist as Record<string, unknown>) ?? d) };
}

export async function removeFromShortlist(plotId: string): Promise<ApiResponse<null>> {
  return safeCall(enquiryApi.delete(`/shortlist/${plotId}`));
}
