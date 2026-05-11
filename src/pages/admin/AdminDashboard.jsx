import React from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "@/lib/adminContext";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ListChecks, MapPin, Users, BarChart3, Download, Building2, Activity } from "lucide-react";

const cards = [
  { title: "Manage KPIs", desc: "Create and manage KPI master data per company & DRM", icon: ListChecks, path: "/admin/kpis", color: "from-blue-500 to-blue-700" },
  { title: "Manage Locations", desc: "Add/edit locations for each company", icon: MapPin, path: "/admin/locations", color: "from-emerald-500 to-emerald-700" },
  { title: "User Management", desc: "Manage admin accounts and user permissions", icon: Users, path: "/admin/users", color: "from-purple-500 to-purple-700", superOnly: true },
  { title: "Monitoring", desc: "Track monthly data submissions and missing entries", icon: Activity, path: "/admin/monitoring", color: "from-amber-500 to-amber-700" },
  { title: "Export Data", desc: "Download all data as Excel/CSV files", icon: Download, path: "/admin/export", color: "from-slate-500 to-slate-700" },
  { title: "DRM Configuration", desc: "Manage company and department configurations", icon: Building2, path: "/admin/config", color: "from-rose-500 to-rose-700", superOnly: true },
];

export default function AdminDashboard() {
  const { adminUser, isSuperAdmin } = useAdmin();

  const { data: kpis = [] } = useQuery({ queryKey: ["kpis"], queryFn: () => base44.entities.KPI.list("sort_order", 500) });
  const { data: locations = [] } = useQuery({ queryKey: ["locations"], queryFn: () => base44.entities.Location.list("name", 500) });
  const { data: allMonthlyData = [] } = useQuery({ queryKey: ["monthly-data-all"], queryFn: () => base44.entities.MonthlyData.list("-created_date", 5000) });

  const now = new Date();
  const thisMonthEntries = allMonthlyData.filter((d) => d.month === now.getMonth() + 1 && d.year === now.getFullYear());
  const visibleCards = cards.filter((c) => !c.superOnly || isSuperAdmin);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Admin Control Panel</h2>
        <p className="text-sm text-muted-foreground mt-1">Welcome, <span className="font-semibold text-foreground">{adminUser?.full_name || adminUser?.email}</span> · {isSuperAdmin ? "Super Admin" : "Admin"}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {[
          { label: "Total KPIs", value: kpis.length, icon: ListChecks },
          { label: "Locations", value: locations.length, icon: MapPin },
          { label: "This Month Entries", value: thisMonthEntries.length, icon: Activity },
          { label: "Total Records", value: allMonthlyData.length, icon: BarChart3 },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <s.icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-xl font-bold tabular-nums">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleCards.map((card) => (
          <Link key={card.path} to={card.path} className="group bg-card rounded-xl border border-border hover:shadow-lg transition-all duration-200 overflow-hidden">
            <div className={`h-2 bg-gradient-to-r ${card.color}`} />
            <div className="p-5 flex items-start gap-4">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center flex-shrink-0`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{card.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}