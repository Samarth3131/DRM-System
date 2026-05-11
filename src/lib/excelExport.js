/**
 * Simple CSV export utility (opens as Excel-compatible file)
 */

export function exportToCSV(filename, headers, rows) {
  const escape = (val) => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvRows = [
    headers.map(escape).join(","),
    ...rows.map((row) => row.map(escape).join(",")),
  ];

  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportDashboardData({ kpis, monthlyDataMap, month, year, company, department, location }) {
  const MONTH_NAMES = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const headers = ["Sr", "KPI Name", "Weightage", "Target", "Achieved", "Score", "Score %", "Company", "Department", "Location", "Month", "Year"];
  const rows = kpis.map((kpi, i) => {
    const md = monthlyDataMap[kpi.id];
    const target = md?.target ?? 100;
    const achieved = md?.achieved ?? 0;
    const score = target > 0 ? Math.min((achieved / target) * kpi.weightage, kpi.weightage) : 0;
    const pct = target > 0 ? Math.min((achieved / target) * 100, 100) : 0;
    return [i + 1, kpi.name, kpi.weightage, target, achieved, score.toFixed(2), pct.toFixed(1) + "%", company, department, location, MONTH_NAMES[month], year];
  });
  exportToCSV(`DRM_Dashboard_${company}_${department}_${location}_${MONTH_NAMES[month]}_${year}`, headers, rows);
}

export function exportYearlyData({ kpis, allMonthlyData, year, company, department, location, months }) {
  const MONTH_NAMES = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const lookup = {};
  allMonthlyData.forEach((d) => {
    if (d.year === year && d.company === company && d.department === department && (!location || d.location === location))
      lookup[`${d.kpi_id}-${d.month}`] = d;
  });

  const monthHeaders = months.flatMap((m) => [`${MONTH_NAMES[m]} Target`, `${MONTH_NAMES[m]} Achieved`, `${MONTH_NAMES[m]} Score%`]);
  const headers = ["Sr", "KPI Name", "Weightage", ...monthHeaders, "Yearly Avg %"];

  const rows = kpis.map((kpi, i) => {
    const monthCells = months.flatMap((m) => {
      const d = lookup[`${kpi.id}-${m}`];
      if (!d) return ["", "", ""];
      const t = d.target || 100;
      const pct = t > 0 ? Math.min((d.achieved / t) * 100, 100).toFixed(1) + "%" : "0%";
      return [t, d.achieved, pct];
    });
    const avgPct = months.reduce((sum, m) => {
      const d = lookup[`${kpi.id}-${m}`];
      if (!d) return sum;
      const t = d.target || 100;
      return sum + (t > 0 ? Math.min((d.achieved / t) * 100, 100) : 0);
    }, 0) / (months.filter((m) => lookup[`${kpi.id}-${m}`]).length || 1);
    return [i + 1, kpi.name, kpi.weightage, ...monthCells, avgPct.toFixed(1) + "%"];
  });

  exportToCSV(`DRM_Yearly_${company}_${department}_${location}_${year}`, headers, rows);
}

export function exportMonitoringData({ monitoringRows }) {
  const headers = ["Company", "Department", "Location", "Month", "Year", "Status", "KPI Count", "Submitted KPIs"];
  const rows = monitoringRows.map((r) => [r.company, r.department, r.location, r.month, r.year, r.status, r.kpiCount, r.submittedCount]);
  exportToCSV(`DRM_Monitoring_Export`, headers, rows);
}