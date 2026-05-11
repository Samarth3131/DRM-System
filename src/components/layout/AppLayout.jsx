import React, { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileEdit, TrendingUp, Shield, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdmin } from "@/lib/adminContext";
import { usePermissions } from "@/lib/permissionContext";
import AdminLogin from "@/pages/admin/AdminLogin";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import RoleNotAssigned from "@/components/shared/RoleNotAssigned";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/monthly-entry", label: "Monthly Entry", icon: FileEdit },
  { path: "/trends", label: "Trends", icon: TrendingUp },
];

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdminMode } = useAdmin();
  const { isAssigned, isViewer, isUser, canEdit } = usePermissions();
  const [showLogin, setShowLogin] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAdminClick = () => {
    if (isAdminMode) { navigate("/admin"); }
    else setShowLogin(true);
  };

  // Block access until role is assigned
  if (!isAssigned) {
    return <RoleNotAssigned />;
  }

  // Viewer cannot access monthly entry — filter nav
  const visibleNavItems = navItems.filter((item) => {
    if (item.path === "/monthly-entry" && !canEdit) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background font-inter">
      {showLogin && <AdminLogin onClose={() => setShowLogin(false)} />}

      <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-base font-bold tracking-tight text-foreground leading-none">DRM System</h1>
                <p className="text-[11px] text-muted-foreground">Departmental Result Matrix</p>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {visibleNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path}
                    className={cn("flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                      isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {/* Admin Button */}
              <Button
                variant={isAdminMode ? "default" : "outline"}
                size="sm"
                className={cn("gap-2 text-xs h-8", isAdminMode ? "bg-slate-800 hover:bg-slate-700 text-white border-slate-800" : "")}
                onClick={handleAdminClick}
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAdminMode ? "Admin Panel" : "Admin"}</span>
              </Button>

              {/* Mobile menu toggle */}
              <button className="md:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav */}
          {mobileOpen && (
            <div className="md:hidden border-t border-border py-2 space-y-1 pb-3">
              {visibleNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
                    className={cn("flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                      isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  );
}