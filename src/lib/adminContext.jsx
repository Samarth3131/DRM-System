import React, { createContext, useContext, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const AdminContext = createContext();

const ADMIN_SESSION_KEY = "drm_admin_session";

export function AdminProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Restore session on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(ADMIN_SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setAdminUser(parsed);
        setIsAdminMode(true);
      }
    } catch {}
  }, []);

  const loginAdmin = async (email, password) => {
    // Use backend function with service role to look up all users (bypasses user-scoped restrictions)
    const res = await base44.functions.invoke("adminLogin", { email, password });
    const data = res.data;
    if (data.error) throw new Error(data.error);

    const effectiveUser = data.user;
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(effectiveUser));
    setAdminUser(effectiveUser);
    setIsAdminMode(true);
    return effectiveUser;
  };

  const logoutAdmin = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminUser(null);
    setIsAdminMode(false);
  };

  const isSuperAdmin = adminUser?.role === "super_admin";

  return (
    <AdminContext.Provider value={{ adminUser, isAdminMode, isSuperAdmin, loginAdmin, logoutAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}