import { useAdmin } from "@/lib/adminContext";
import { Navigate } from "react-router-dom";

export default function AdminGuard({ children }) {
  const { isAdminMode } = useAdmin();
  if (!isAdminMode) return <Navigate to="/" replace />;
  return children;
}