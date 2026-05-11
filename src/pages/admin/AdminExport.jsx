import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileSpreadsheet, BarChart3, Activity, Table2 } from "lucide-react";
import { COMPANIES, DEPARTMENTS, MONTH_NAMES_FULL } from "@/lib/constants";
import { exportDashboardData, exportYearlyData, exportMonitoringData, exportToCSV } from "@/lib/excelExport";

const now = new Date();

export default function AdminExport() {
  const [company, setCompany] = useState(COMPANIES[0]);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [location, setLocation] = useState("");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data: locations = [] } = useQuery({ queryKey: ["locations"], queryFn: () => base44.entities.Location.list("name", 500) });
  const { data: allKpis = [] } = useQuery({ queryKey: ["kpis"], queryFn: () => base44.entities.KPI.list("sort_order", 500) });
  const { data: allMonthlyData = [] } = useQuery({ queryKey: ["monthly-data-all"], queryFn: () => base44.entities.MonthlyData.list("-created_date", 5000) });

  const compLocations = locations.filter((l) => l.company === company);
  const currentYear = now.getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const kpis = useMemo(() => allKpis.filter((k) => k.company === company && k.department === department), [allKpis, company, department]);

  const monthlyDataMap = useMemo(() => {
    const map = {};
    allMonthlyData.filter((d) => d.month === month && d.year === year && d.company === company && d.department === department && (!location || d.location === location))
      .forEach((d) => { map[d.kpi_id] = d; });
    return map;
  }, [allMonthlyData, month, year, company, department, location]);

  const activeMonths = useMemo(() => {
    const months = new Set();
    allMonthlyData.filter((d) => d.year === year && d.company === company && d.department === department && (!location || d.location === location))
      .forEach((d) => months.add(d.month));
    return Array.from(months).sort((a, b) => a - b);
  }, [allMonthlyData, year, company, department, location]);

  const monitoringRows = useMemo(() => {
    const rows = [];
    COMPANIES.forEach((comp) => {
      const compLocs = locations.filter((l) => l.company === comp);
      DEPARTMENTS.forEach((dept) => {
        const deptKpis = allKpis.filter((k) => k.company === comp && k.department === dept);
        if (deptKpis.length === 0) return;
        compLocs.forEach((loc) => {
          const submitted = allMonthlyData.filter((d) => d.company === comp && d.department === dept && d.location === loc.name && d.month === month && d.year === year);
          const submittedCount = deptKpis.filter((k) => submitted.find((d) => d.kpi_id === k.id)).length;
          const status = submittedCount === 0 ? "missing" : submittedCount < deptKpis.length ? "partial" : "complete";
          rows.push({ company: comp, department: dept, location: loc.name, month, year, kpiCount: deptKpis.length, submittedCount, status });
        });
      });
    });
    return rows;
  }, [locations, allKpis, allMonthlyData, month, year]);

  const exportAllRaw = () => {
    const headers = ["KPI ID", "Company", "Department", "Location", "Month", "Year", "Target", "Achieved", "Created Date"];
    const rows = allMonthlyData.map((d) => [d.kpi_id, d.company, d.department, d.location, d.month, d.year, d.target, d.achieved, d.created_date]);
    exportToCSV("DRM_All_Raw_Data", headers, rows);
  };

  const exportCards = [
    {
      title: "Monthly Dashboard Export",
      desc: `Export ${MONTH_NAMES_FULL[month - 1]} ${year} dashboard for selected filters`,
      icon: BarChart3,
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      onClick: () => exportDashboardData({ kpis, monthlyDataMap, month, year, company, department, location }),
    },
    {
      title: "Yearly Overview Export",
      desc: `Export full ${year} yearly data for selected filters`,
      icon: Table2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      onClick: () => exportYearlyData({ kpis, allMonthlyData, year, company, department, location, months: activeMonths }),
    },
    {
      title: "Monitoring Status Export",
      desc: `Export submission status for ${MONTH_NAMES_FULL[month - 1]} ${year}`,
      icon: Activity,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-200",
      onClick: () => exportMonitoringData({ monitoringRows }),
    },
    {
      title: "Full Raw Data Export",
      desc: "Export all monthly data records (all companies, all years)",
      icon: FileSpreadsheet,
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-200",
      onClick: exportAllRaw,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Export Data</h2>
        <p className="text-sm text-muted-foreground mt-1">Download data as CSV (Excel-compatible) files</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-card rounded-xl border border-border p-3">
        <span className="text-xs font-semibold text-muted-foreground">Filter:</span>
        <Select value={company} onValueChange={(v) => { setCompany(v); setLocation(""); }}>
          <SelectTrigger className="w-[160px] h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={department} onValueChange={setDepartment}>
          <SelectTrigger className="w-[140px] h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger className="w-[150px] h-9 text-sm"><SelectValue placeholder="All locations" /></SelectTrigger>
          <SelectContent><SelectItem value={null}>All</SelectItem>{compLocations.map((l) => <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
          <SelectTrigger className="w-[140px] h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{MONTH_NAMES_FULL.map((m, i) => <SelectItem key={i + 1} value={String(i + 1)}>{m}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
          <SelectTrigger className="w-[100px] h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {/* Export Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {exportCards.map((card) => (
          <div key={card.title} className={`bg-card rounded-xl border ${card.border} p-5 flex items-start gap-4`}>
            <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center flex-shrink-0`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm">{card.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 mb-3">{card.desc}</p>
              <Button variant="outline" size="sm" className="gap-2 h-8 text-xs" onClick={card.onClick}>
                <Download className="w-3.5 h-3.5" /> Download CSV
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-muted/40 rounded-xl border border-border p-4 text-sm text-muted-foreground">
        <strong className="text-foreground">Tip:</strong> CSV files open directly in Microsoft Excel, Google Sheets, and LibreOffice. All data is formatted for easy editing and analysis.
      </div>
    </div>
  );
}