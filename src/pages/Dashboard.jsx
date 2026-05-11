import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Download } from "lucide-react";
import MonthSelector from "../components/dashboard/MonthSelector";
import StatsRow from "../components/dashboard/StatsRow";
import KPITable from "../components/dashboard/KPITable";
import MonthlyColumns from "../components/dashboard/MonthlyColumns";
import OrgFilters from "../components/shared/OrgFilters";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { COMPANIES, DEPARTMENTS } from "@/lib/constants";
import { exportDashboardData, exportYearlyData } from "@/lib/excelExport";
import { usePermissions } from "@/lib/permissionContext";

const now = new Date();

export default function Dashboard() {
  const { isScopedAccess, isViewer, assignedCompany, assignedDepartment, assignedLocation, assignedCompanies, assignedDepartments, assignedLocations } = usePermissions();

  const scopedCompanies = isScopedAccess ? assignedCompanies : COMPANIES;
  const scopedDepartments = isScopedAccess ? assignedDepartments : DEPARTMENTS;

  const [company, setCompany] = useState(isScopedAccess && assignedCompany ? assignedCompany : COMPANIES[0]);
  const [department, setDepartment] = useState(isScopedAccess && assignedDepartment ? assignedDepartment : DEPARTMENTS[0]);
  const [location, setLocation] = useState(isScopedAccess && assignedLocation ? assignedLocation : "");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data: locations = [] } = useQuery({
    queryKey: ["locations"],
    queryFn: () => base44.entities.Location.list("name", 500)
  });

  const { data: allKpis = [] } = useQuery({
    queryKey: ["kpis"],
    queryFn: () => base44.entities.KPI.list("sort_order", 500)
  });

  const { data: allMonthlyData = [] } = useQuery({
    queryKey: ["monthly-data-all"],
    queryFn: () => base44.entities.MonthlyData.list("-created_date", 5000)
  });

  // KPIs are now per company+department only (not per location)
  const kpis = useMemo(() => allKpis.filter(
    (k) => k.company === company && k.department === department
  ), [allKpis, company, department]);

  // Filter monthly data for current selection
  const monthlyDataMap = useMemo(() => {
    const map = {};
    allMonthlyData.
    filter((d) => d.month === month && d.year === year && d.company === company && d.department === department && (!location || d.location === location)).
    forEach((d) => {map[d.kpi_id] = d;});
    return map;
  }, [allMonthlyData, month, year, company, department, location]);

  const { totalWeightage, totalScore } = useMemo(() => {
    let tw = 0,ts = 0;
    kpis.forEach((kpi) => {
      tw += kpi.weightage || 0;
      const md = monthlyDataMap[kpi.id];
      const target = md?.target || 100;
      const achieved = md?.achieved || 0;
      ts += target > 0 ? Math.min(achieved / target * kpi.weightage, kpi.weightage) : 0;
    });
    return { totalWeightage: tw, totalScore: ts };
  }, [kpis, monthlyDataMap]);

  const activeMonths = useMemo(() => {
    const months = new Set();
    allMonthlyData.
    filter((d) => d.year === year && d.company === company && d.department === department && (!location || d.location === location)).
    forEach((d) => months.add(d.month));
    return Array.from(months).sort((a, b) => a - b);
  }, [allMonthlyData, year, company, department, location]);

  // Set default location when company changes
  React.useEffect(() => {
    const allowed = isScopedAccess ? assignedLocations : null;
    const locs = locations.filter((l) => l.company === company && (!allowed || allowed.includes(l.name)));
    if (locs.length > 0 && !locs.find((l) => l.name === location)) {
      setLocation(locs[0].name);
    }
  }, [company, locations, isScopedAccess, assignedLocations]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">KPI Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Departmental Result Matrix — Performance Overview</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrgFilters
            company={company} department={department} location={location} locations={locations}
            onCompany={isScopedAccess ? (v) => {setCompany(v);setLocation("");} : setCompany}
            onDepartment={isScopedAccess ? setDepartment : setDepartment}
            onLocation={setLocation}
            allowedCompanies={isScopedAccess ? scopedCompanies : undefined}
            allowedDepartments={isScopedAccess ? scopedDepartments : undefined}
            allowedLocations={isScopedAccess ? assignedLocations : undefined} />
          
          <div className="flex items-center gap-2 border-l border-border pl-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <MonthSelector month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
          </div>
        </div>
      </div>

      {/* Context Badge */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-primary text-xs font-semibold px-3 py-1 rounded-full bg-slate-50">
          {company}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-[#4545ba] bg-slate-50">
          {department} DRM
        </span>
        {location &&
        <span className="inline-flex items-center gap-1.5 text-amber-700 text-xs font-semibold px-3 py-1 rounded-full bg-slate-50">
            📍 {location}
          </span>
        }
      </div>

      <StatsRow totalWeightage={totalWeightage} totalScore={totalScore} kpiCount={kpis.length} />

      <Tabs defaultValue="current" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <TabsList>
            <TabsTrigger value="current">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly Overview</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs"
            onClick={() => exportDashboardData({ kpis, monthlyDataMap, month, year, company, department, location: location || "All" })}>
              <Download className="w-3.5 h-3.5" /> Export Month
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs"
            onClick={() => exportYearlyData({ kpis, allMonthlyData, year, company, department, location: location || "All", months: activeMonths })}>
              <Download className="w-3.5 h-3.5" /> Export Year
            </Button>
          </div>
        </div>

        <TabsContent value="current">
          {kpis.length === 0 ?
          <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground">
              No KPIs found for the selected Company / Department / Location.
            </div> :

          <KPITable kpis={kpis} monthlyDataMap={monthlyDataMap} totalWeightage={totalWeightage} totalScore={totalScore} />
          }
        </TabsContent>

        <TabsContent value="yearly">
          {activeMonths.length > 0 ?
          <MonthlyColumns kpis={kpis} allMonthlyData={allMonthlyData} year={year} months={activeMonths} company={company} department={department} location={location} /> :

          <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground">
              No data recorded for {year} with this filter combination.
            </div>
          }
        </TabsContent>
      </Tabs>
    </div>);

}