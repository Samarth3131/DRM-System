import { Target, Award, TrendingUp, BarChart3 } from "lucide-react";
import ScoreBadge from "./ScoreBadge";

export default function StatsRow({ totalWeightage, totalScore, kpiCount }) {
  const overallPercent = totalWeightage > 0 ? (totalScore / totalWeightage) * 100 : 0;

  const stats = [
    { label: "Total KPIs", value: kpiCount, icon: BarChart3, color: "bg-primary/10 text-primary" },
    { label: "Total Weightage", value: totalWeightage, icon: Target, color: "bg-accent/10 text-accent" },
    { label: "Total Score", value: totalScore.toFixed(1), icon: Award, color: "bg-emerald-50 text-emerald-600" },
    { label: "Overall %", value: null, icon: TrendingUp, color: "bg-amber-50 text-amber-600", badge: overallPercent },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((s) => (
        <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center flex-shrink-0`}>
            <s.icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
            {s.badge !== undefined ? (
              <ScoreBadge score={s.badge} />
            ) : (
              <p className="text-lg font-bold tabular-nums">{s.value}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}