import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import type { MetricsResponse } from "../../types/api";

interface ModelComparisonChartProps {
  metrics: MetricsResponse;
}

const metricNames = [
  { label: "Accuracy", key: "accuracy" },
  { label: "Precision", key: "precision" },
  { label: "Recall", key: "recall" },
  { label: "F1 Score", key: "f1_score" },
  { label: "ROC-AUC", key: "roc_auc" },
] as const;

export default function ModelComparisonChart({
  metrics,
}: ModelComparisonChartProps) {

  const chartData = metricNames.map(({ label, key }) => ({
    metric: label,

    "Random Forest": Number(
      (metrics["Random Forest"][key] * 100).toFixed(2)
    ),

    "XGBoost": Number(
      (metrics["XGBoost"][key] * 100).toFixed(2)
    ),
  }));

  return (
    <section className="chart-card">

      <div className="chart-heading">
        <h2>Model Performance</h2>

        <p>
          Random Forest and XGBoost test-set comparison (%)
        </p>
      </div>

      <div className="chart-container">

        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="metric"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12 }}
            />

            <Tooltip />

            <Legend />

            <Bar
              dataKey="Random Forest"
              fill="#32945A"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />

            <Bar
              dataKey="XGBoost"
              fill="#A8DFB8"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />

          </BarChart>
        </ResponsiveContainer>

      </div>

    </section>
  );
}