// ─── API Response Shape ────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  error?: string;
  message?: string;
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export type Role = "BUSINESS" | "ADMIN";

export interface User {
  id: string;
  email: string;
  phone: string;
  companyName: string;
  role: Role;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  companyName: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ─── JWT Decoded ────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}

// ─── Plots ─────────────────────────────────────────────────────────────────

export type PlotStatus = "AVAILABLE" | "SOLD" | "RESERVED" | "UNDER_NEGOTIATION";

export type PlotType =
  | "RESIDENTIAL"
  | "COMMERCIAL"
  | "OFFICE"
  | "INDUSTRIAL"
  | "AGRICULTURAL"
  | "MIXED_USE";

export interface Plot {
  id: string;
  title: string;
  description: string;
  city: string;
  locality: string;
  address: string;
  size: number;
  sizeSqFt: number;
  sizeUnit: string;
  price: number;
  status: PlotStatus;
  plotType: PlotType;
  images: string[];
  amenities: string[];
  facing: string;
  plotNumber: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlotFilters {
  city?: string;
  locality?: string;
  minSize?: number;
  maxSize?: number;
  status?: PlotStatus | "";
  plotType?: PlotType | "";
  search?: string;
}

export interface CreatePlotPayload {
  title: string;
  description: string;
  city: string;
  locality: string;
  address: string;
  sizeSqFt: number;
  // keep size for backward compat
  size: number;
  sizeUnit: string;
  price: number;
  status: PlotStatus;
  plotType: PlotType;
  amenities: string[];
  facing: string;
  plotNumber: string;
}

// ─── Enquiry ───────────────────────────────────────────────────────────────

export type EnquiryStatus = "NEW" | "IN_PROGRESS" | "CONTACTED" | "CLOSED";

export interface Enquiry {
  id: string;
  plotId: string;
  userId: string;
  plot?: Plot;
  user?: Partial<User>;
  message: string;
  status: EnquiryStatus;
  remarks: string;
  contactedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnquiryPayload {
  plotId: string;
  message: string;
}

export interface UpdateEnquiryPayload {
  status?: EnquiryStatus;
  remarks?: string;
}

// ─── Shortlist ─────────────────────────────────────────────────────────────

export interface Shortlist {
  id: string;
  plotId: string;
  userId: string;
  plot?: Plot;
  createdAt: string;
}
