import React, { createContext, useContext, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";

const PermissionContext = createContext(null);

// Helper: ensure value is always an array
const toArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === "string" && val.trim()) return [val]; // backward compat
  return [];
};

export const PermissionProvider = ({ children }) => {
  const { user } = useAuth();

  const permissions = useMemo(() => {
    if (!user) return { ready: false };

    const role = user.role || null;
    const isAssigned = !!role;
    const isSuperAdmin = role === "super_admin";
    const isAdmin = role === "admin" || role === "super_admin";
    const isViewer = role === "viewer";
    const isUser = role === "user";

    // Multi-value assigned scopes (arrays), with backward-compat for old string fields
    const assignedCompanies = toArray(user.companies || user.company);
    const assignedDepartments = toArray(user.departments || user.department);
    const assignedLocations = toArray(user.locations || user.location);

    // Convenience singles (first assigned, for default selections)
    const assignedCompany = assignedCompanies[0] || null;
    const assignedDepartment = assignedDepartments[0] || null;
    const assignedLocation = assignedLocations[0] || null;

    // Can they edit monthly data?
    const canEdit = isAdmin || isUser;

    // Can they view data?
    const canView = isAssigned;

    // Is their access scoped to assigned orgs only?
    const isScopedAccess = isUser;

    // Scope checkers
    const canAccessCompany = (c) => isAdmin || !isScopedAccess || assignedCompanies.includes(c);
    const canAccessDepartment = (d) => isAdmin || !isScopedAccess || assignedDepartments.includes(d);
    const canAccessLocation = (l) => isAdmin || !isScopedAccess || assignedLocations.includes(l);

    return {
      ready: true,
      role,
      isAssigned,
      isSuperAdmin,
      isAdmin,
      isViewer,
      isUser,
      canEdit,
      canView,
      isScopedAccess,
      // Multi arrays
      assignedCompanies,
      assignedDepartments,
      assignedLocations,
      // Single convenience (first)
      assignedCompany,
      assignedDepartment,
      assignedLocation,
      // Checkers
      canAccessCompany,
      canAccessDepartment,
      canAccessLocation,
    };
  }, [user]);

  return (
    <PermissionContext.Provider value={permissions}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermissions = () => {
  const ctx = useContext(PermissionContext);
  if (!ctx) throw new Error("usePermissions must be used within PermissionProvider");
  return ctx;
};