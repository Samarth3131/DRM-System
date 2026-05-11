import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ScoreBadge from "./ScoreBadge";

function getScoreStyle(pct) {
  if (pct >= 100) return { backgroundColor: "#1a9e5c", color: "#fff" };
  if (pct >= 90)  return { backgroundColor: "#4cbb84", color: "#fff" };
  if (pct >= 80)  return { backgroundColor: "#a8dfc4", color: "#1a4731" };
  if (pct >= 60)  return { backgroundColor: "#f9baba", color: "#7f1d1d" };
  return           { backgroundColor: "#f28b82", color: "#7f1d1d" };
}

export default function KPITable({ kpis, monthlyDataMap, totalWeightage, totalScore }) {
  const validEntries = kpis.map((kpi) => monthlyDataMap[kpi.id]).filter(Boolean);
  const avgTarget = validEntries.length > 0 ? Math.round(validEntries.reduce((s, d) => s + (d.target || 100), 0) / validEntries.length) : null;
  const avgAchieved = validEntries.length > 0 ? Math.round(validEntries.reduce((s, d) => s + (d.achieved || 0), 0) / validEntries.length) : null;
  const totalScorePct = totalWeightage > 0 ? (totalScore / totalWeightage) * 100 : 0;

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/5 hover:bg-primary/5">
              <TableHead className="w-14 text-center font-bold text-xs">Sr No</TableHead>
              <TableHead className="font-bold text-xs min-w-[260px]">KPI</TableHead>
              <TableHead className="text-center font-bold text-xs w-24">Weightage</TableHead>
              <TableHead className="text-center font-bold text-xs w-20">Target</TableHead>
              <TableHead className="text-center font-bold text-xs w-24">Achieved</TableHead>
              <TableHead className="text-center font-bold text-xs w-20">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {kpis.map((kpi, index) => {
              const md = monthlyDataMap[kpi.id];
              const target = md?.target || 100;
              const achieved = md?.achieved || 0;
              const score = target > 0 ? Math.min((achieved / target) * kpi.weightage, kpi.weightage) : 0;
              const scorePercent = target > 0 ? Math.min((achieved / target) * 100, 100) : 0;

              const heatmap = getScoreStyle(scorePercent);
              return (
                <TableRow key={kpi.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="text-center font-medium text-sm tabular-nums">{index + 1}</TableCell>
                  <TableCell className="font-medium text-sm">{kpi.name}</TableCell>
                  <TableCell className="text-center font-semibold text-sm tabular-nums">{kpi.weightage}</TableCell>
                  <TableCell className="text-center text-sm tabular-nums">{target}</TableCell>
                  <TableCell className="text-center font-semibold text-sm tabular-nums">{achieved}</TableCell>
                  <TableCell className="text-center font-semibold text-sm tabular-nums rounded" style={heatmap}>{score.toFixed(1)}</TableCell>
                </TableRow>
              );
            })}

            {/* Totals Row */}
            <TableRow className="bg-primary/5 hover:bg-primary/5 border-t-2 border-primary/20">
              <TableCell className="text-center font-bold" colSpan={2}>
                Total
              </TableCell>
              <TableCell className="text-center font-bold tabular-nums">{totalWeightage}</TableCell>
              <TableCell className="text-center font-bold tabular-nums">{avgTarget ?? "—"}</TableCell>
              <TableCell className="text-center font-bold tabular-nums">{avgAchieved ?? "—"}</TableCell>
              <TableCell className="text-center font-bold tabular-nums rounded" style={getScoreStyle(totalScorePct)}>{totalScore.toFixed(1)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}