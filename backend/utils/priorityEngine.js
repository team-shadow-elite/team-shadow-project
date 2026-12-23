const ATTENTION_THRESHOLD = Number(process.env.ATTENTION_THRESHOLD) || 60;
const CRITICAL_THRESHOLD = Number(process.env.CRITICAL_THRESHOLD) || 85;

/**
 * Convert ultrasonic distance (cm) to fill percentage (0-100).
 */
function calculateFillPercentage(distanceCm, capacityCm = 100) {
  if (capacityCm <= 0) return 0;
  const raw = ((capacityCm - distanceCm) / capacityCm) * 100;
  return Math.min(100, Math.max(0, Math.round(raw)));
}

/**
 * Determine bin status from fill percentage using configurable thresholds.
 */
function getBinStatus(fillPercentage) {
  if (fillPercentage >= CRITICAL_THRESHOLD) return 'Critical';
  if (fillPercentage >= ATTENTION_THRESHOLD) return 'Attention';
  return 'Normal';
}

/**
 * Return recommended next action for a given bin status.
 */
function getRecommendedAction(status) {
  if (status === 'Critical') return 'Dispatch collection team immediately';
  if (status === 'Attention') return 'Schedule collection in next route';
  return 'No immediate action required';
}

/**
 * Calculate an explainable collection priority score (0-100+) for a bin.
 */
function calculatePriorityScore(bin) {
  const fill = bin.fillPercentage || 0;
  const status = bin.status || getBinStatus(fill);

  // 1. Fill level factor (up to 55 points)
  const fillScore = Math.round(fill * 0.55 * 10) / 10;

  // 2. Urgency / status factor (0, 10, or 25 points)
  const urgencyMap = { Normal: 0, Attention: 10, Critical: 25 };
  const urgencyScore = urgencyMap[status] ?? 0;

  // 3. Time since last collection (1 point per 3 hours, capped at 20 points)
  const lastCollected = bin.lastCollectedAt ? new Date(bin.lastCollectedAt) : new Date(bin.createdAt || Date.now());
  const hoursSinceCollection = Math.max(0, (Date.now() - lastCollected.getTime()) / (1000 * 60 * 60));
  const timeScore = Math.min(20, Math.round((hoursSinceCollection / 3) * 10) / 10);

  const totalScore = Math.round((fillScore + urgencyScore + timeScore) * 10) / 10;

  const reasons = [`Fill level: ${fill}%`];
  if (status !== 'Normal') reasons.push(`Status: ${status}`);
  reasons.push(`${Math.round(hoursSinceCollection)}h since last collection`);

  return {
    priorityScore: totalScore,
    breakdown: {
      fillScore,
      urgencyScore,
      timeScore,
      hoursSinceCollection: Math.round(hoursSinceCollection * 10) / 10,
    },
    reason: reasons.join(' • '),
    recommendedAction: getRecommendedAction(status),
  };
}

module.exports = {
  ATTENTION_THRESHOLD,
  CRITICAL_THRESHOLD,
  calculateFillPercentage,
  getBinStatus,
  getRecommendedAction,
  calculatePriorityScore,
};
