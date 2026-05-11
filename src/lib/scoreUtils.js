/**
 * Calculate score, capped at weightage (i.e. score% never exceeds 100%)
 */
export function calcScore(achieved, target, weightage) {
  if (!target || target <= 0) return 0;
  const raw = (achieved / target) * weightage;
  return Math.min(raw, weightage);
}

/**
 * Calculate score percentage, capped at 100%
 */
export function calcScorePct(achieved, target) {
  if (!target || target <= 0) return 0;
  return Math.min((achieved / target) * 100, 100);
}