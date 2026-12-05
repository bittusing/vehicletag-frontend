import { Navigate } from "react-router-dom";
import useAccess from "../../hooks/useAccess";
import { Action } from "../../services/staffService";

// path -> required permission (staff). Affiliates are only allowed on AFFILIATE_PATHS.
const REQUIRED: Record<string, [string, Action]> = {
  "qr/tags": ["tags", "read"],
  "qr/tags/:shortCode/view": ["tags", "read"],
  "qr/tags/:shortCode/edit": ["tags", "edit"],
  "qr/generate": ["tags", "write"],
  "activate/:shortCode": ["tags", "edit"],
  "affiliate-partners": ["partners", "read"],
  "affiliate-partners/add": ["partners", "write"],
  "affiliate-partners/:id/view": ["partners", "read"],
  "affiliate-partners/:id/edit": ["partners", "edit"],
  "affiliate-partners/:id/tags": ["partners", "read"],
  "sales": ["sales", "read"],
  "sales/add": ["sales", "write"],
  "sales/:id/view": ["sales", "read"],
  "sales/:id/edit": ["sales", "edit"],
  "sales/report": ["sales", "read"],
  "wallet": ["wallet", "read"],
  "wallet/management": ["wallet", "read"],
  "store/orders": ["orders", "read"],
  "store/partner-applications": ["partners", "read"],
  "store/enquiries": ["enquiries", "read"],
  "settings": ["staff", "read"],
};
const AFFILIATE_PATHS = new Set([
  "qr/tags", "qr/tags/:shortCode/view", "activate/:shortCode", "sales", "sales/add", "sales/:id/view", "wallet", "affiliate-partners/:id/tags", "profile", "profile/settings",
]);

export default function RouteGuard({ path, children }: { path: string; children: React.ReactNode }) {
  const { access, can } = useAccess();
  let role = access?.role;
  if (!role) { try { role = JSON.parse(localStorage.getItem("user") || "{}").role; } catch { /* ignore */ } }
  if (!role) return <>{children}</>; // still loading; the API enforces access anyway
  if (role === "Affiliate") return AFFILIATE_PATHS.has(path) ? <>{children}</> : <Navigate to="/" replace />;
  const need = REQUIRED[path];
  if (need && access && !can(need[0], need[1])) return <Navigate to="/" replace />;
  return <>{children}</>;
}
