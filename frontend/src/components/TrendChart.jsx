import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// yearlyTotals: [{ year, cases }]  forecast: { nextYear, predictedCases }
export default function TrendChart({ yearlyTotals, forecast }) {
  const data = yearlyTotals.map((t) => ({ year: t.year, actual: t.cases, predicted: null }));

  if (forecast?.nextYear && data.length) {
    const lastActual = data[data.length - 1];
    lastActual.predicted = lastActual.actual;
    data.push({ year: forecast.nextYear, actual: null, predicted: forecast.predictedCases });
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="year" stroke="var(--text-muted)" />
        <YAxis stroke="var(--text-muted)" />
        <Tooltip
          contentStyle={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 8,
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="actual"
          name="Recorded cases"
          stroke="#8c1f28"
          strokeWidth={2.5}
          dot={{ r: 4 }}
          connectNulls
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="predicted"
          name="Predicted"
          stroke="#a9791f"
          strokeWidth={2.5}
          strokeDasharray="6 4"
          dot={{ r: 4 }}
          connectNulls
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
