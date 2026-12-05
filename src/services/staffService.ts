import { API } from "../api";
import { END_POINT } from "../api/UrlProvider";

export type Action = "read" | "write" | "edit";
export type Access = { role: string; roleLabel: string; name?: string; permissions: Record<string, Action[]> };

export interface Department { _id: string; name: string; description?: string; isActive: boolean; employees: number }
export interface Staff {
  _id: string; name: string; email: string; phone: string; role: string; roleLabel: string;
  designation?: string; department: { _id: string; name: string } | null; isActive: boolean; lastLogin?: string | null; createdAt: string;
}
export interface RolePreset { role: string; label: string; description: string; permissions: Record<string, Action[]> }
export interface RolesInfo { modules: Record<string, string>; actions: Action[]; roles: RolePreset[] }

const unwrap = <T,>(r: { data?: unknown; error?: unknown }): T => {
  if (r.error) throw new Error(String(r.error));
  return r.data as T;
};

export const getMyAccess = async () => unwrap<Access>(await API.getAuthAPI(END_POINT.ADMIN_ME_ACCESS, true));
export const getRolesInfo = async () => unwrap<RolesInfo>(await API.getAuthAPI(END_POINT.ADMIN_ROLES, true));

export const getDepartments = async () => unwrap<Department[]>(await API.getAuthAPI(END_POINT.ADMIN_DEPARTMENTS, true));
export const createDepartment = async (b: { name: string; description?: string }) =>
  unwrap<Department>(await API.postAuthAPI(b, END_POINT.ADMIN_DEPARTMENTS, true));
export const updateDepartment = async (id: string, b: { name: string; description?: string; isActive?: boolean }) =>
  unwrap<Department>(await API.PutAuthAPI(b, id, END_POINT.ADMIN_DEPARTMENTS, true));
export const deleteDepartment = async (id: string) => unwrap<unknown>(await API.DeleteAuthAPI(id, END_POINT.ADMIN_DEPARTMENTS, true));

export const getStaff = async (params: Record<string, unknown> = {}) => unwrap<Staff[]>(await API.getAuthAPI(END_POINT.ADMIN_STAFF, true, params));
export const createStaff = async (b: Record<string, unknown>) => unwrap<Staff>(await API.postAuthAPI(b, END_POINT.ADMIN_STAFF, true));
export const updateStaff = async (id: string, b: Record<string, unknown>) => unwrap<Staff>(await API.PutAuthAPI(b, id, END_POINT.ADMIN_STAFF, true));

// profile (self)
export const getUser = async (id: string) => unwrap<Record<string, string>>(await API.getAuthAPI(`user/${id}`, true));
export const updateUser = async (id: string, b: Record<string, unknown>) => unwrap<Record<string, string>>(await API.PutAuthAPI(b, id, "user", true));
