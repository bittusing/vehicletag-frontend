import { useEffect, useState } from "react";
import { Access, Action, getMyAccess } from "../services/staffService";

const KEY = "vt_access";
const read = (): Access | null => {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
};

/** Permissions of the logged-in staff member. Affiliates get an empty map (they have their own menu). */
export default function useAccess() {
  const [access, setAccess] = useState<Access | null>(read());
  useEffect(() => {
    if (!localStorage.getItem("accessToken")) return;
    getMyAccess()
      .then((a) => { localStorage.setItem(KEY, JSON.stringify(a)); setAccess(a); })
      .catch(() => {});
  }, []);
  const can = (module: string, action: Action = "read") => Boolean(access?.permissions?.[module]?.includes(action));
  return { access, can, role: access?.role };
}
