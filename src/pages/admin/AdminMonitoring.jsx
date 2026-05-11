import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, AlertCircle, Download } from "lucide-react";
import { COMPANIES, DEPARTMENTS, MONTH_NAMES_FULL } from "@/lib/constants";
import { exportMonitoringData } from "@/lib/excelExport";

const now = new Date();

export default function AdminMonitoring() {
  const [company, setCompany] = useState("all");
  const [department, setDepartment] = useState("all");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data: locations = [] } = useQuery({ queryKey: ["locations"], queryFn: () => base44.entities.Location.list("name", 500) });
  const { data: allKpis = [] } = useQuery({ queryKey: ["kpis"], queryFn: () => base44.entities.KPI.list("sort_order", 500) });
  const { data: allMonthlyData = [] } = useQuery({ queryKey: ["monthly-data-all"], queryFn: () => base44.entities.MonthlyData.list("-created_date", 5000) });

  const currentYear = now.getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  // Build monitoring matrix: for each company+dept+location combination, check if all KPIs have data for selected month/year
  const monitoringRows = useMemo(() => {
    const rows = [];
    const targetCompanies = company === "all" ? COMPANIES : [company];
    const targetDepts = department === "all" ? DEPARTMENTS : [department];

    targetCompanies.forEach((comp) => {
      const compLocations = locations.filter((l) => l.company === comp);
      targetDepts.forEach((dept) => {
        const deptKpis = allKpis.filter((k) => k.company === comp && k.department === dept);
        if (deptKpis.length === 0) return;

        compLocations.forEach((loc) => {
          const submitted = allMonthlyData.filter(
            (d) => d.company === comp && d.department === dept && d.location === loc.name && d.month === month && d.year === year
          );
          const submittedKpiIds = new Set(submitted.map((d) => d.kpi_id));
          const submittedCount = deptKpis.filter((k) => submittedKpiIds.has(k.id)).length;
          const total = deptKpis.length;
          const status = submittedCount === 0 ? "missing" : submittedCount < total ? "partial" : "complete";
          rows.push({ company: comp, department: dept, location: loc.name, month, year, kpiCount: total, submittedCount, status });
        });
      });
    });
    return rows;
  }, [locations, allKpis, allMonthlyData, company, department, month, year]);

  const summary = useMemo(() => ({
    total: monitoringRows.length,
    complete: monitoringRows.filter((r) => r.status === "complete").length,
    partial: monitoringRows.filter((r) => r.status === "partial").length,
    missing: monitoringRows.filter((r) => r.status === "missing").length,
  }), [monitoringRows]);

  const statusConfig = {
    complete: { label: "Complete", icon: CheckCircle2, className: "text-emerald-600 bg-emerald-50 border-emerald-200" },
    partial: { label: "Partial", icon: AlertCircle, className: "text-amber-600 bg-amber-50 border-amber-200" },
    missing: { label: "Missing", icon: XCircle, className: "text-red-600 bg-red-50 border-red-200" },
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div><h2 className="text-2xl font-bold">Monthly Monitoring</h2><p className="text-sm text-muted-foreground mt-1">Track data submission status across all locations</p></div>
        <Button variant="outline" className="gap-2 self-start" onClick={() => exportMonitoringData({ monitoringRows })}>
          <Download className="w-4 h-4" /> Export
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-card rounded-xl border border-border p-3">
        <Select value={company} onValueChange={setCompany}>
          <SelectTrigger className="w-[160px] h-9 text-sm"><SelectValue placeholder="Company" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Companies</SelectItem>{COMPANIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={department} onValueChange={setDepartment}>
          <SelectTrigger className="w-[140px] h-9 text-sm"><SelectValue placeholder="Department" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Departments</SelectItem>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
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

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: summary.total, color: "bg-primary/10 text-primary" },
          { label: "Complete", value: summary.complete, color: "bg-emerald-100 text-emerald-700" },
          { label: "Partial", value: summary.partial, color: "bg-amber-100 text-amber-700" },
          { label: "Missing", value: summary.missing, color: "bg-red-100 text-red-700" },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl border border-border p-4 text-center">
            <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
            <p className={`text-2xl font-bold tabular-nums mt-1 px-2 py-0.5 rounded-lg inline-block ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-primary/5 hover:bg-primary/5">
                <TableHead className="font-bold text-xs">Company</TableHead>
                <TableHead className="font-bold text-xs">Department</TableHead>
                <TableHead className="font-bold text-xs">Location</TableHead>
                <TableHead className="text-center font-bold text-xs">KPIs</TableHead>
                <TableHead className="text-center font-bold text-xs">Submitted</TableHead>
                <TableHead className="text-center font-bold text-xs">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monitoringRows.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No data found for the selected filters.</TableCell></TableRow>
              ) : (
                monitoringRows.map((row, i) => {
                  const sc = statusConfig[row.status];
                  const Icon = sc.icon;
                  return (
                    <TableRow key={i} className="hover:bg-muted/30">
                      <TableCell className="text-sm font-medium">{row.company}</TableCell>
                      <TableCell className="text-sm">{row.department}</TableCell>
                      <TableCell className="text-sm">{row.location}</TableCell>
                      <TableCell className="text-center text-sm tabular-nums">{row.kpiCount}</TableCell>
                      <TableCell className="text-center text-sm tabular-nums">{row.submittedCount}/{row.kpiCount}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${sc.className}`}>
                          <Icon className="w-3 h-3" />{sc.label}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}