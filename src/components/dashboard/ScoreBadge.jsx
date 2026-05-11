import { cn } from "@/lib/utils";

export default function ScoreBadge({ score, showPercent = true }) {
  if (score === null || score === undefined || isNaN(score)) {
    return <span className="text-muted-foreground text-sm">—</span>;
  }

  // Cap display at 100%
  const capped = Math.min(score, 100);

  const getColorClass = (val) => {
    if (val >= 90) return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (val >= 70) return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold border tabular-nums",
        getColorClass(capped)
      )}
    >
      {Math.round(capped)}{showPercent ? "%" : ""}
    </span>
  );
}