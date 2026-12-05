import { API } from "../api";
import { END_POINT } from "../api/UrlProvider";

export interface StoreOrder {
  _id: string;
  orderNumber: string;
  productType: "physical" | "digital";
  customer: { name: string; phone: string; email?: string };
  vehicle: { number: string; type: string };
  shipping?: { address?: string; city?: string; state?: string; pincode?: string };
  amount: number;
  commissionAmount: number;
  referralCode?: string | null;
  affiliate?: { name?: string; companyName?: string; referralCode?: string } | null;
  payment: { status: "created" | "paid" | "failed"; paymentId?: string | null; paidAt?: string | null };
  fulfilmentStatus: string;
  courier?: string | null;
  trackingNumber?: string | null;
  notes?: string;
  tag?: { shortCode: string; qrUrl: string; stickerUrl?: string } | null;
  createdAt: string;
}

export interface PartnerApplication {
  _id: string;
  program: "referral" | "wholesale";
  name: string;
  businessName?: string;
  phone: string;
  email: string;
  city?: string;
  state?: string;
  businessType?: string;
  expectedMonthlyVolume?: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

interface Paged<T> { items: T[]; total: number; page: number; pages: number }

const unwrap = <T,>(response: { data?: unknown; error?: unknown }): T => {
  if (response.error) throw new Error(String(response.error));
  const d = response.data as { data?: T } & T;
  return (d && typeof d === "object" && "data" in d && d.data ? d.data : d) as T;
};

export const getOrders = async (params: Record<string, unknown>) =>
  unwrap<Paged<StoreOrder>>(await API.getAuthAPI(END_POINT.ADMIN_ORDERS, true, params));

export const updateOrder = async (
  id: string,
  body: { fulfilmentStatus: string; courier?: string; trackingNumber?: string; notes?: string }
) => unwrap<StoreOrder>(await API.patchAuthAPI(body, `${END_POINT.ADMIN_ORDERS}/${id}`, true));

export const getPartnerApplications = async (params: Record<string, unknown>) =>
  unwrap<Paged<PartnerApplication>>(await API.getAuthAPI(END_POINT.ADMIN_PARTNER_APPLICATIONS, true, params));

export const approvePartnerApplication = async (id: string, body: { commissionPercentage: number }) =>
  unwrap<{ email: string; referralCode: string; tempPassword: string }>(
    await API.postAuthAPI(body, `${END_POINT.ADMIN_PARTNER_APPLICATIONS}/${id}/approve`, true)
  );

export const rejectPartnerApplication = async (id: string, reason?: string) =>
  unwrap<PartnerApplication>(await API.postAuthAPI({ reason }, `${END_POINT.ADMIN_PARTNER_APPLICATIONS}/${id}/reject`, true));

export interface Enquiry {
  _id: string;
  source: "contact" | "franchise";
  name: string;
  email?: string;
  phone?: string;
  subject?: string;
  message: string;
  status: "new" | "in-progress" | "closed";
  createdAt: string;
}

export const getEnquiries = async (params: Record<string, unknown>) =>
  unwrap<Paged<Enquiry>>(await API.getAuthAPI(END_POINT.ADMIN_ENQUIRIES, true, params));

export const updateEnquiry = async (id: string, status: Enquiry["status"]) =>
  unwrap<Enquiry>(await API.patchAuthAPI({ status }, `${END_POINT.ADMIN_ENQUIRIES}/${id}`, true));
