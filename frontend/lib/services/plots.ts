import { plotsApi, safeCall } from "@/lib/api";
import type { Plot, PlotFilters, CreatePlotPayload, ApiResponse } from "@/types";

function normalizePlot(raw: Record<string, unknown>): Plot {
  const sizeSqFt = Number(raw.sizeSqFt ?? raw.size ?? raw.area ?? 0);
  return {
    id:          String(raw.id         ?? raw._id       ?? ""),
    title:       String(raw.title      ?? "Untitled Plot"),
    description: String(raw.description ?? ""),
    city:        String(raw.city        ?? ""),
    locality:    String(raw.locality    ?? ""),
    address:     String(raw.address     ?? ""),
    sizeSqFt,
    size:        sizeSqFt,
    sizeUnit:    String(raw.sizeUnit    ?? "sqft"),
    price:       Number(raw.price       ?? raw.cost ?? 0),
    status:      (raw.status   as Plot["status"])   ?? "AVAILABLE",
    plotType:    (raw.plotType as Plot["plotType"]) ?? "RESIDENTIAL",
    images:      Array.isArray(raw.images)    ? raw.images.map(String)    : [],
    amenities:   Array.isArray(raw.amenities) ? raw.amenities.map(String) : [],
    facing:      String(raw.facing      ?? ""),
    plotNumber:  String(raw.plotNumber  ?? raw.plot_number ?? ""),
    createdAt:   String(raw.createdAt   ?? raw.created_at ?? new Date().toISOString()),
    updatedAt:   String(raw.updatedAt   ?? raw.updated_at ?? new Date().toISOString()),
  };
}

function normalizePlots(raw: unknown): Plot[] {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : ((raw as Record<string, unknown>).plots as unknown[] ?? []);
  return (arr as Record<string, unknown>[]).map(normalizePlot);
}

export async function getPlots(filters?: PlotFilters): Promise<ApiResponse<Plot[]>> {
  const params: Record<string, string> = {};
  if (filters?.city)     params.city     = filters.city;
  if (filters?.locality) params.locality = filters.locality;
  if (filters?.status)   params.status   = filters.status;
  if (filters?.plotType) params.plotType = filters.plotType;
  if (filters?.minSize)  params.minSize  = String(filters.minSize);
  if (filters?.maxSize)  params.maxSize  = String(filters.maxSize);
  if (filters?.search)   params.search   = filters.search;
  const res = await safeCall<unknown>(plotsApi.get("/plots", { params }));
  if (!res.success) return { ...res, data: [] };
  return { ...res, data: normalizePlots(res.data) };
}

export async function getPlotById(id: string): Promise<ApiResponse<Plot | null>> {
  const res = await safeCall<unknown>(plotsApi.get(`/plots/${id}`));
  if (!res.success) return { ...res, data: null };
  const d = res.data as Record<string, unknown>;
  const plotData = (d.plot as Record<string, unknown>) ?? d;
  return { ...res, data: normalizePlot(plotData) };
}

export async function createPlot(payload: CreatePlotPayload): Promise<ApiResponse<Plot | null>> {
  const res = await safeCall<unknown>(plotsApi.post("/plots", payload));
  if (!res.success) return { ...res, data: null };
  const d = res.data as Record<string, unknown>;
  return { ...res, data: normalizePlot((d.plot as Record<string, unknown>) ?? d) };
}

export async function updatePlot(id: string, payload: Partial<CreatePlotPayload>): Promise<ApiResponse<Plot | null>> {
  const res = await safeCall<unknown>(plotsApi.put(`/plots/${id}`, payload));
  if (!res.success) return { ...res, data: null };
  const d = res.data as Record<string, unknown>;
  return { ...res, data: normalizePlot((d.plot as Record<string, unknown>) ?? d) };
}

export async function deletePlot(id: string): Promise<ApiResponse<null>> {
  return safeCall(plotsApi.delete(`/plots/${id}`));
}
