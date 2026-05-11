import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import MonthSelector from "../components/dashboard/MonthSelector";
import ScoreBadge from "../components/dashboard/ScoreBadge";
import OrgFilters from "../components/shared/OrgFilters";
import { COMPANIES, DEPARTMENTS, MONTH_NAMES_FULL } from "@/lib/constants";

function getScoreStyle(pct) {
  if (pct >= 100) return { backgroundColor: "#1a9e5c", color: "#fff" };
  if (pct >= 90)  return { backgroundColor: "#4cbb84", color: "#fff" };
  if (pct >= 80)  return { backgroundColor: "#a8dfc4", color: "#1a4731" };
  if (pct >= 60)  return { backgroundColor: "#f9baba", color: "#7f1d1d" };
  return           { backgroundColor: "#f28b82", color: "#7f1d1d" };
}
import { usePermissions } from "@/lib/permissionContext";
import NoPermission from "@/components/shared/NoPermission";

const now = new Date();

export default function MonthlyEntry() {
  const { canEdit, isScopedAccess, assignedCompany, assignedDepartment, assignedLocation, assignedCompanies, assignedDepartments, assignedLocations } = usePermissions();

  const scopedCompanies = isScopedAccess ? assignedCompanies : COMPANIES;
  const scopedDepartments = isScopedAccess ? assignedDepartments : DEPARTMENTS;

  const [company, setCompany] = useState(isScopedAccess && assignedCompany ? assignedCompany : COMPANIES[0]);
  const [department, setDepartment] = useState(isScopedAccess && assignedDepartment ? assignedDepartment : DEPARTMENTS[0]);
  const [location, setLocation] = useState(isScopedAccess && assignedLocation ? assignedLocation : "");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [entries, setEntries] = useState({});
  const [saving, setSaving] = useState(false);

  const queryClient = useQueryClient();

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

  // KPIs are per company+department only (location only applies to monthly data)
  const kpis = useMemo(() =>
    allKpis.filter((k) => k.company === company && k.department === department),
    [allKpis, company, department]
  );

  const existingData = useMemo(() => {
    const map = {};
    allMonthlyData
      .filter((d) => d.month === month && d.year === year && d.company === company && d.department === department && d.location === location)
      .forEach((d) => { map[d.kpi_id] = d; });
    return map;
  }, [allMonthlyData, month, year, company, department, location]);

  useEffect(() => {
    const newEntries = {};
    kpis.forEach((kpi) => {
      const existing = existingData[kpi.id];
      newEntries[kpi.id] = { target: existing?.target ?? 100, achieved: existing?.achieved ?? 0, existingId: existing?.id || null };
    });
    setEntries(newEntries);
  }, [kpis, existingData]);

  // Auto-set default location
  useEffect(() => {
    const allowed = isScopedAccess ? assignedLocations : null;
    const locs = locations.filter((l) => l.company === company && (!allowed || allowed.includes(l.name)));
    if (locs.length > 0 && !locs.find((l) => l.name === location)) setLocation(locs[0].name);
  }, [company, locations, isScopedAccess, assignedLocations]);

  const updateEntry = (kpiId, field, value) => {
    setEntries((prev) => ({ ...prev, [kpiId]: { ...prev[kpiId], [field]: Number(value) || 0 } }));
  };

  const handleSave = async () => {
    if (!location) { toast.error("Please select a location"); return; }
    setSaving(true);
    const promises = kpis.map((kpi) => {
      const entry = entries[kpi.id];
      if (!entry) return null;
      const data = { kpi_id: kpi.id, company, department, location, month, year, target: entry.target, achieved: entry.achieved };
      return entry.existingId
        ? base44.entities.MonthlyData.update(entry.existingId, data)
        : base44.entities.MonthlyData.create(data);
    });
    await Promise.all(promises.filter(Boolean));
    queryClient.invalidateQueries({ queryKey: ["monthly-data-all"] });
    setSaving(false);
    toast.success("Monthly data saved successfully!");
  };

  const totalScore = kpis.reduce((sum, kpi) => {
    const e = entries[kpi.id] || { target: 100, achieved: 0 };
    return sum + (e.target > 0 ? Math.min((e.achieved / e.target) * kpi.weightage, kpi.weightage) : 0);
  }, 0);

  const totalWeightage = kpis.reduce((sum, k) => sum + (k.weightage || 0), 0);

  if (!canEdit) {
    return <NoPermission message="You do not have permission to submit monthly data." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Monthly Entry</h2>
          <p className="text-sm text-muted-foreground mt-1">Record achieved values for each KPI</p>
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
          <MonthSelector month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">{MONTH_NAMES_FULL[month - 1]} {year} — KPI Achievements</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">{company} · {department} · {location || "No location selected"}</p>
          </div>
          {kpis.length > 0 && totalWeightage > 0 && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Overall Score</p>
              <p className="text-xl font-bold tabular-nums">{totalScore.toFixed(1)}<span className="text-sm text-muted-foreground">/{totalWeightage}</span></p>
            </div>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5 hover:bg-primary/5">
                  <TableHead className="w-14 text-center font-bold text-xs">Sr</TableHead>
                  <TableHead className="font-bold text-xs min-w-[220px]">KPI Name</TableHead>
                  <TableHead className="text-center font-bold text-xs w-20">Wt.</TableHead>
                  <TableHead className="text-center font-bold text-xs w-28">Target</TableHead>
                  <TableHead className="text-center font-bold text-xs w-28">Achieved</TableHead>
                  <TableHead className="text-center font-bold text-xs w-20">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!location ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">Please select a location to continue.</TableCell></TableRow>
                ) : kpis.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No KPIs configured for this selection. Add KPIs first.</TableCell></TableRow>
                ) : (
                  <>
                    {kpis.map((kpi, index) => {
                      const entry = entries[kpi.id] || { target: 100, achieved: 0 };
                      const score = entry.target > 0 ? Math.min((entry.achieved / entry.target) * kpi.weightage, kpi.weightage) : 0;
                      const pct = entry.target > 0 ? Math.min((entry.achieved / entry.target) * 100, 100) : 0;
                      return (
                        <TableRow key={kpi.id} className="hover:bg-muted/30">
                          <TableCell className="text-center text-sm">{index + 1}</TableCell>
                          <TableCell className="text-sm font-medium">{kpi.name}</TableCell>
                          <TableCell className="text-center text-sm font-semibold">{kpi.weightage}</TableCell>
                          <TableCell className="text-center p-1">
                            <Input type="number" className="w-24 mx-auto text-center h-9 text-sm" value={entry.target} onChange={(e) => updateEntry(kpi.id, "target", e.target.value)} />
                          </TableCell>
                          <TableCell className="text-center p-1">
                            <Input type="number" className="w-24 mx-auto text-center h-9 text-sm" value={entry.achieved} onChange={(e) => updateEntry(kpi.id, "achieved", e.target.value)} />
                          </TableCell>
                          <TableCell className="text-center text-sm font-semibold tabular-nums" style={getScoreStyle(pct)}>{score.toFixed(1)}</TableCell>
                        </TableRow>
                      );
                    })}
                    {/* Totals row */}
                    {(() => {
                      const validEntries = kpis.map((kpi) => entries[kpi.id]).filter(Boolean);
                      const avgTarget = validEntries.length > 0 ? Math.round(validEntries.reduce((s, e) => s + (e.target || 0), 0) / validEntries.length) : null;
                      const avgAchieved = validEntries.length > 0 ? Math.round(validEntries.reduce((s, e) => s + (e.achieved || 0), 0) / validEntries.length) : null;
                      return (
                        <TableRow className="border-t-2 border-border bg-muted/50 hover:bg-muted/50">
                          <TableCell colSpan={2} className="text-right text-xs font-bold uppercase tracking-wide text-muted-foreground pr-3">Overall</TableCell>
                          <TableCell className="text-center font-bold">{totalWeightage}</TableCell>
                          <TableCell className="text-center font-bold tabular-nums">{avgTarget ?? "—"}</TableCell>
                          <TableCell className="text-center font-bold tabular-nums">{avgAchieved ?? "—"}</TableCell>
                          <TableCell className="text-center font-bold tabular-nums" style={getScoreStyle(totalWeightage > 0 ? (totalScore / totalWeightage) * 100 : 0)}>{totalScore.toFixed(1)}</TableCell>
                        </TableRow>
                      );
                    })()}
                  </>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {kpis.length > 0 && location && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving} className="gap-2 px-6">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Monthly Data
          </Button>
        </div>
      )}
    </div>
  );
}