/**
 * Simple least-squares linear regression, used to forecast next year's
 * crime count from a city's historical yearly totals.
 *
 * points: [{ x: year, y: cases }, ...] (needs at least 2 distinct years)
 * Returns slope, intercept, a predict(x) fn, and r2 (goodness of fit, 0-1).
 */
function linearRegression(points) {
  const n = points.length;
  if (n < 2) {
    const flat = n === 1 ? points[0].y : 0;
    return { slope: 0, intercept: flat, r2: 0, predict: () => flat };
  }

  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumXX = points.reduce((s, p) => s + p.x * p.x, 0);

  const denominator = n * sumXX - sumX * sumX;
  const slope = denominator === 0 ? 0 : (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  const meanY = sumY / n;
  const ssTot = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  const ssRes = points.reduce((s, p) => {
    const predicted = slope * p.x + intercept;
    return s + (p.y - predicted) ** 2;
  }, 0);
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);

  return {
    slope,
    intercept,
    r2,
    predict: (x) => slope * x + intercept,
  };
}

/**
 * Forecasts next year's total cases for a city from its yearly totals.
 * yearlyTotals: [{ year, cases }, ...] sorted or unsorted, one entry per year.
 */
function forecastNextYear(yearlyTotals) {
  if (!yearlyTotals.length) {
    return { nextYear: null, predictedCases: 0, trend: "flat", changePercent: 0, r2: 0 };
  }

  const points = yearlyTotals.map((t) => ({ x: t.year, y: t.cases }));
  const { predict, r2, slope } = linearRegression(points);

  const lastYear = Math.max(...yearlyTotals.map((t) => t.year));
  const nextYear = lastYear + 1;
  const lastValue = yearlyTotals.find((t) => t.year === lastYear).cases;

  const predictedRaw = predict(nextYear);
  const predictedCases = Math.max(0, Math.round(predictedRaw));

  const changePercent = lastValue === 0 ? 0 : Math.round(((predictedCases - lastValue) / lastValue) * 1000) / 10;

  let trend = "flat";
  if (slope > 0.5) trend = "up";
  else if (slope < -0.5) trend = "down";

  return { nextYear, predictedCases, trend, changePercent, r2: Math.round(r2 * 100) / 100 };
}

module.exports = { linearRegression, forecastNextYear };
