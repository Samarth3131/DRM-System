import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ScoreBadge from "./ScoreBadge";

const MONTH_NAMES = [
  "", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

function getHeatmapStyle(pct) {
  if (pct >= 100) return { backgroundColor: "#1a9e5c", color: "#fff" };
  if (pct >= 90)  return { backgroundColor: "#4cbb84", color: "#fff" };
  if (pct >= 80)  return { backgroundColor: "#a8dfc4", color: "#1a4731" };
  if (pct >= 60)  return { backgroundColor: "#f9baba", color: "#7f1d1d" };
  return           { backgroundColor: "#f28b82", color: "#7f1d1d" };
}

export default function MonthlyColumns({ kpis, allMonthlyData, year, months, company, department, location }) {
  const lookup = {};
  allMonthlyData.forEach((d) => {
    if (d.year === year && d.company === company && d.department === department && (!location || d.location === location))
      lookup[`${d.kpi_id}-${d.month}`] = d;
  });

  const getKpiAvgPct = (kpi) => {
    const scores = months.map((m) => {
      const d = lookup[`${kpi.id}-${m}`];
      if (!d) return null;
      const target = d.target || 100;
      return target > 0 ? Math.min((d.achieved / target) * 100, 100) : 0;
    }).filter((v) => v !== null);
    if (scores.length === 0) return null;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  };

  const getKpiAvgScore = (kpi) => {
    const scores = months.map((m) => {
      const d = lookup[`${kpi.id}-${m}`];
      if (!d) return null;
      const target = d.target || 100;
      return target > 0 ? Math.min((d.achieved / target) * kpi.weightage, kpi.weightage) : 0;
    }).filter((v) => v !== null);
    if (scores.length === 0) return null;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  };

  const getKpiAvgTarget = (kpi) => {
    const vals = months.map((m) => lookup[`${kpi.id}-${m}`]?.target ?? null).filter((v) => v !== null);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };

  const getKpiAvgAchieved = (kpi) => {
    const vals = months.map((m) => {
      const d = lookup[`${kpi.id}-${m}`];
      return d ? d.achieved : null;
    }).filter((v) => v !== null);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };

  const totalWeightage = kpis.reduce((sum, k) => sum + (k.weightage || 0), 0);
  const totalAvgScore = kpis.reduce((sum, kpi) => sum + (getKpiAvgScore(kpi) ?? 0), 0);
  const totalAvgPct = totalWeightage > 0 ? (totalAvgScore / totalWeightage) * 100 : 0;

  // Overall yearly avg target & achieved (average of each KPI's avg)
  const yearlyTargetVals = kpis.map(getKpiAvgTarget).filter((v) => v !== null);
  const yearlyAchievedVals = kpis.map(getKpiAvgAchieved).filter((v) => v !== null);
  const overallYearlyTarget = yearlyTargetVals.length > 0 ? yearlyTargetVals.reduce((a, b) => a + b, 0) / yearlyTargetVals.length : null;
  const overallYearlyAchieved = yearlyAchievedVals.length > 0 ? yearlyAchievedVals.reduce((a, b) => a + b, 0) / yearlyAchievedVals.length : null;

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            {/* Row 1: Group headers */}
            <TableRow className="hover:bg-transparent border-b-0">
              <TableHead
                rowSpan={2}
                className="text-center font-bold text-xs bg-muted/60 border-r border-border w-10"
              >
                Sr
              </TableHead>
              <TableHead
                rowSpan={2}
                className="font-bold text-xs bg-muted/60 border-r border-border min-w-[200px]"
              >
                KPI
              </TableHead>
              <TableHead
                rowSpan={2}
                className="text-center font-bold text-xs bg-muted/60 border-r border-border w-14"
              >
                Wt.
              </TableHead>

              {/* ── YEARLY avg group – right after Wt. ── */}
              <TableHead
                colSpan={3}
                className="text-center font-bold text-[11px] tracking-wide uppercase border-r-2 border-amber-400 bg-amber-50 text-amber-700 px-3"
              >
                ★ Yearly
              </TableHead>

              {/* Monthly groups */}
              {months.map((m) => (
                <TableHead
                  key={m}
                  colSpan={3}
                  className="text-center font-bold text-xs border-l border-border bg-accent/10"
                >
                  {MONTH_NAMES[m]}-{String(year).slice(-2)}
                </TableHead>
              ))}
            </TableRow>

            {/* Row 2: Sub-headers */}
            <TableRow className="hover:bg-transparent">
              {/* Yearly sub-headers */}
              <TableHead className="text-center text-[11px] font-semibold bg-amber-50 text-amber-600 border-l border-amber-200 w-16">
                Target
              </TableHead>
              <TableHead className="text-center text-[11px] font-semibold bg-amber-50 text-amber-600 w-16">
                Achieved
              </TableHead>
              <TableHead className="text-center text-[11px] font-semibold bg-amber-50 text-amber-600 border-r-2 border-amber-400 w-16">
                Score
              </TableHead>

              {/* Monthly sub-headers */}
              {months.map((m) => (
                <React.Fragment key={m}>
                  <TableHead className="text-center text-[11px] font-semibold border-l border-border w-16">Target</TableHead>
                  <TableHead className="text-center text-[11px] font-semibold w-16">Achieved</TableHead>
                  <TableHead className="text-center text-[11px] font-semibold w-16">Score</TableHead>
                </React.Fragment>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {kpis.map((kpi, idx) => {
              const avgScore    = getKpiAvgScore(kpi);
              const avgTarget   = getKpiAvgTarget(kpi);
              const avgAchieved = getKpiAvgAchieved(kpi);
              const avgPct      = getKpiAvgPct(kpi);
              const yearlyHeatmap = avgScore !== null ? getHeatmapStyle(avgPct ?? 0) : {};

              return (
                <TableRow key={kpi.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="text-center text-xs tabular-nums text-muted-foreground border-r border-border">{idx + 1}</TableCell>
                  <TableCell className="text-sm font-medium border-r border-border">{kpi.name}</TableCell>
                  <TableCell className="text-center text-sm font-bold tabular-nums border-r border-border">{kpi.weightage}</TableCell>

                  {/* Yearly avg cells */}
                  <TableCell className="text-center text-sm tabular-nums bg-amber-50/60 font-semibold border-l border-amber-200">
                    {avgTarget !== null ? Math.round(avgTarget) : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-center text-sm tabular-nums bg-amber-50/60 font-semibold">
                    {avgAchieved !== null ? Math.round(avgAchieved) : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-center text-sm tabular-nums font-semibold border-r-2 border-amber-400" style={avgScore !== null ? yearlyHeatmap : {}}>
                    {avgScore !== null ? avgScore.toFixed(1) : <span className="text-muted-foreground">—</span>}
                  </TableCell>

                  {/* Monthly cells */}
                  {months.map((m) => {
                    const d        = lookup[`${kpi.id}-${m}`];
                    const target   = d?.target || 100;
                    const achieved = d?.achieved || 0;
                    const score    = target > 0 ? Math.min((achieved / target) * kpi.weightage, kpi.weightage) : 0;
                    const scorePct = kpi.weightage > 0 ? Math.round((score / kpi.weightage) * 100) : 0;
                    const heatmap  = d ? getHeatmapStyle(scorePct) : {};
                    return (
                      <React.Fragment key={m}>
                        <TableCell className="text-center text-sm tabular-nums border-l border-border">
                          {d ? target : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-center text-sm tabular-nums">
                          {d ? achieved : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-center text-sm tabular-nums font-semibold" style={heatmap}>
                          {d ? `${scorePct}%` : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                      </React.Fragment>
                    );
                  })}
                </TableRow>
              );
            })}

            {/* Footer: overall averages row */}
            <TableRow className="border-t-2 border-border bg-muted/50 hover:bg-muted/50">
              <TableCell colSpan={2} className="text-right text-xs font-bold uppercase tracking-wide text-muted-foreground border-r border-border pr-3">
                Overall
              </TableCell>
              <TableCell className="text-center font-bold border-r border-border">{totalWeightage}</TableCell>

              {/* Overall yearly avg */}
              <TableCell className="text-center bg-amber-50/80 font-bold tabular-nums border-l border-amber-200">
                {overallYearlyTarget !== null ? Math.round(overallYearlyTarget) : <span className="text-muted-foreground">—</span>}
              </TableCell>
              <TableCell className="text-center bg-amber-50/80 font-bold tabular-nums">
                {overallYearlyAchieved !== null ? Math.round(overallYearlyAchieved) : <span className="text-muted-foreground">—</span>}
              </TableCell>
              <TableCell className="text-center font-bold border-r-2 border-amber-400 tabular-nums" style={getHeatmapStyle(totalAvgPct)}>
                {totalAvgScore.toFixed(1)}
              </TableCell>

              {/* Per-month overall score */}
              {months.map((m) => {
                let ts = 0, count = 0;
                const monthTargets = [], monthAchieveds = [];
                kpis.forEach((kpi) => {
                  const d = lookup[`${kpi.id}-${m}`];
                  if (d) {
                    const target = d.target || 100;
                    ts += target > 0 ? Math.min((d.achieved / target) * kpi.weightage, kpi.weightage) : 0;
                    count++;
                    monthTargets.push(d.target || 100);
                    monthAchieveds.push(d.achieved || 0);
                  }
                });
                const totalPct = totalWeightage > 0 ? Math.round((ts / totalWeightage) * 100) : 0;
                const avgTarget = monthTargets.length > 0 ? Math.round(monthTargets.reduce((a, b) => a + b, 0) / monthTargets.length) : null;
                const avgAchieved = monthAchieveds.length > 0 ? Math.round(monthAchieveds.reduce((a, b) => a + b, 0) / monthAchieveds.length) : null;
                return (
                  <React.Fragment key={m}>
                    <TableCell className="text-center font-bold border-l border-border tabular-nums">
                      {avgTarget !== null ? avgTarget : <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className="text-center font-bold tabular-nums">
                      {avgAchieved !== null ? avgAchieved : <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className="text-center font-bold tabular-nums" style={count > 0 ? getHeatmapStyle(totalPct) : {}}>
                      {count > 0 ? `${totalPct}%` : <span className="text-muted-foreground text-sm">—</span>}
                    </TableCell>
                  </React.Fragment>
                );
              })}
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}