import { Outlet, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import { useAdmin } from "@/lib/adminContext";
import { LayoutDashboard, ListChecks, MapPin, Users, Activity, Download, Building2, LogOut, ChevronLeft, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { path: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { path: "/admin/kpis", label: "Manage KPIs", icon: ListChecks },
  { path: "/admin/locations", label: "Locations", icon: MapPin },
  { path: "/admin/monitoring", label: "Monitoring", icon: Activity },
  { path: "/admin/export", label: "Export", icon: Download },
  { path: "/admin/users", label: "Users", icon: Users, superOnly: true },
  { path: "/admin/config", label: "DRM Config", icon: Building2, superOnly: true },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { adminUser, isSuperAdmin, isAdminMode, logoutAdmin } = useAdmin();

  if (!isAdminMode) return <Navigate to="/" replace />;
  const handleLogout = () => { logoutAdmin(); navigate("/"); };
  const visibleNav = navItems.filter((n) => !n.superOnly || isSuperAdmin);

  return (
    <div className="dark min-h-screen bg-slate-950 font-inter">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-700">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs mr-1">
                <ChevronLeft className="w-3.5 h-3.5" /> Back to App
              </Link>
              <div className="w-px h-4 bg-slate-600" />
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-bold leading-none">DRM Admin Panel</p>
                <p className="text-slate-400 text-[11px]">{isSuperAdmin ? "Super Admin" : "Admin"} · {adminUser?.email}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-slate-800 gap-2 text-xs" onClick={handleLogout}>
              <LogOut className="w-3.5 h-3.5" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex max-w-[1600px] mx-auto">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-52 bg-slate-900 min-h-[calc(100vh-56px)] sticky top-14 p-3 gap-1 border-r border-slate-700">
          {visibleNav.map((item) => {
            const isActive = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path) && item.path !== "/admin" || location.pathname === item.path;
            const exactActive = location.pathname === item.path;
            const active = item.exact ? exactActive : location.pathname === item.path || (!item.exact && location.pathname.startsWith(item.path) && item.path !== "/admin");
            return (
              <Link key={item.path} to={item.path}
                className={cn("flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active ? "bg-white/10 text-white" : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </aside>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-700 flex justify-around px-2 py-1">
          {visibleNav.slice(0, 5).map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={cn("flex flex-col items-center gap-0.5 p-2 rounded-lg text-[10px] font-medium transition-colors",
                  active ? "text-white" : "text-slate-500"
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </nav>

        {/* Main content */}
        <main className="flex-1 p-4 sm:p-6 pb-20 md:pb-6 text-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
}