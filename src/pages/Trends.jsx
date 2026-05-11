import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, LabelList } from "recharts";
import OrgFilters from "../components/shared/OrgFilters";
import { COMPANIES, DEPARTMENTS, MONTH_NAMES_SHORT } from "@/lib/constants";
import { usePermissions } from "@/lib/permissionContext";

const now = new Date();

export default function Trends() {
  const { isScopedAccess, assignedCompany, assignedDepartment, assignedLocation, assignedCompanies, assignedDepartments, assignedLocations } = usePermissions();

  const scopedCompanies = isScopedAccess ? assignedCompanies : COMPANIES;
  const scopedDepartments = isScopedAccess ? assignedDepartments : DEPARTMENTS;

  const [company, setCompany] = useState(isScopedAccess && assignedCompany ? assignedCompany : COMPANIES[0]);
  const [department, setDepartment] = useState(isScopedAccess && assignedDepartment ? assignedDepartment : DEPARTMENTS[0]);
  const [location, setLocation] = useState(isScopedAccess && assignedLocation ? assignedLocation : "");
  const [year, setYear] = useState(now.getFullYear());
  const currentYear = now.getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const { data: locations = [] } = useQuery({
    queryKey: ["locations"],
    queryFn: () => base44.entities.Location.list("name", 500),
  });

  const { data: allKpis = [] } = useQuery({
    queryKey: ["kpis"],
    queryFn: () => base44.entities.KPI.list("sort_order", 500),
  });

  const { data: allMonthlyData = [] } = useQuery({
    queryKey: ["monthly-data-all"],
    queryFn: () => base44.entities.MonthlyData.list("-created_date", 5000),
  });

  // KPIs are per company+department only
  const kpis = useMemo(() =>
    allKpis.filter((k) => k.company === company && k.department === department),
    [allKpis, company, department]
  );

  const filteredData = useMemo(() =>
    allMonthlyData.filter((d) => d.year === year && d.company === company && d.department === department && (!location || d.location === location)),
    [allMonthlyData, year, company, department, location]
  );

  const kpiMap = useMemo(() => {
    const m = {};
    kpis.forEach((k) => { m[k.id] = k; });
    return m;
  }, [kpis]);

  const overallTrend = useMemo(() => {
    const overallWeightage = kpis.reduce((s, k) => s + (k.weightage || 0), 0);
    return MONTH_NAMES_SHORT.map((name, i) => {
      const monthData = filteredData.filter((d) => d.month === i + 1);
      let ts = 0;
      monthData.forEach((d) => {
        const kpi = kpiMap[d.kpi_id];
        if (kpi) { const t = d.target || 100; ts += t > 0 ? (d.achieved / t) * kpi.weightage : 0; }
      });
      const pct = overallWeightage > 0 && monthData.length > 0 ? (ts / overallWeightage) * 100 : null;
      return { month: name, score: pct !== null ? Math.round(pct * 10) / 10 : null };
    });
  }, [filteredData, kpis, kpiMap]);

  const kpiTrend = useMemo(() => {
    return MONTH_NAMES_SHORT.map((name, i) => {
      const monthData = filteredData.filter((d) => d.month === i + 1);
      const row = { month: name };
      kpis.forEach((kpi) => {
        const d = monthData.find((md) => md.kpi_id === kpi.id);
        if (d) { const t = d.target || 100; row[kpi.name] = t > 0 ? Math.round((d.achieved / t) * 100) : 0; }
      });
      return row;
    });
  }, [filteredData, kpis]);

  const COLORS = ["hsl(220,70%,50%)", "hsl(175,60%,42%)", "hsl(142,60%,45%)", "hsl(38,92%,50%)", "hsl(0,84%,60%)", "hsl(270,60%,55%)", "hsl(30,80%,55%)", "hsl(200,70%,50%)", "hsl(330,70%,55%)", "hsl(160,50%,40%)"];

  React.useEffect(() => {
    const allowed = isScopedAccess ? assignedLocations : null;
    const locs = locations.filter((l) => l.company === company && (!allowed || allowed.includes(l.name)));
    if (locs.length > 0 && !locs.find((l) => l.name === location)) setLocation(locs[0].name);
  }, [company, locations, isScopedAccess, assignedLocations]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Performance Trends</h2>
          <p className="text-sm text-muted-foreground mt-1">Monthly performance analysis</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrgFilters
            company={company} department={department} location={location} locations={locations}
            onCompany={(v) => { setCompany(v); setLocation(""); }}
            onDepartment={setDepartment}
            onLocation={setLocation}
            allowedCompanies={isScopedAccess ? scopedCompanies : undefined}
            allowedDepartments={isScopedAccess ? scopedDepartments : undefined}
            allowedLocations={isScopedAccess ? assignedLocations : undefined}
          />
          <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
            <SelectTrigger className="w-[100px] bg-card h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>{years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Overall Score Trend — {year}</CardTitle>
          <p className="text-xs text-muted-foreground">{company} · {department} · {location}</p>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overallTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 13 }} />
                <Bar dataKey="score" name="Score %" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="score" position="top" style={{ fontSize: 11, fontWeight: 600, fill: "hsl(var(--foreground))" }} formatter={(v) => v !== null ? `${v}%` : ""} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">KPI-wise Performance — {year}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={kpiTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {kpis.map((kpi, i) => (
                  <Line key={kpi.id} type="monotone" dataKey={kpi.name} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} connectNulls={false}>
                    <LabelList dataKey={kpi.name} position="top" style={{ fontSize: 10, fontWeight: 600, fill: COLORS[i % COLORS.length] }} formatter={(v) => v !== undefined ? `${v}%` : ""} />
                  </Line>
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}