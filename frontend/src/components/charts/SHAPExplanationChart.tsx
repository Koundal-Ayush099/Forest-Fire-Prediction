
import {
  Brain,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";

import type {
  SHAPExplanationResponse,
} from "../../types/api";

interface SHAPExplanationChartProps {
  explanation: SHAPExplanationResponse | null;
  loading: boolean;
  error: string;
}

const featureLabels: Record<string, string> = {
  "numerical__Rain": "Rainfall",
  "numerical__Temperature": "Temperature",
  "numerical__RH": "Relative Humidity",
  "numerical__Ws": "Wind Speed",
  "categorical__Region_Bejaia": "Region — Bejaia",
  "categorical__Region_Sidi-Bel Abbes":
    "Region — Sidi-Bel Abbes",
};

export default function SHAPExplanationChart({
  explanation,
  loading,
  error,
}: SHAPExplanationChartProps) {

  const chartData = (explanation?.features ?? [])
    .map((feature) => ({
      name:
        featureLabels[feature.feature] ??
        feature.feature,
      contribution: feature.shap_value,
    }))
    .sort(
      (a, b) =>
        Math.abs(b.contribution) -
        Math.abs(a.contribution)
    );

  const maxContribution = Math.max(
    0.01,
    ...chartData.map(
      (item) => Math.abs(item.contribution)
    )
  );

  const totalContribution = chartData.reduce(
    (total, item) => total + item.contribution,
    0
  );

  const predictedClass =
    explanation?.prediction === 1
      ? "Fire"
      : "No Fire";

  return (
    <section className="chart-card">

      {/* Header */}

      <div className="shap-chart-header">

        <div className="chart-heading">
          <h2>Individual Prediction Explanation</h2>
          <p>Random Forest · TreeSHAP</p>
        </div>

        <div className="stat-icon">
          <Brain size={24} />
        </div>

      </div>

      {/* Loading state */}

      {loading && (
        <div className="result-state" role="status">

          <LoaderCircle
            size={30}
            className="spinner"
          />

          <h3>Generating Explanation</h3>

          <p>Calculating SHAP feature contributions.</p>

        </div>
      )}

      {/* Error state */}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {/* Empty state */}

      {!explanation && !loading && !error && (
        <div className="result-state">

          <Brain size={32} />

          <h3>Awaiting Prediction</h3>

          <p>
            Generate a prediction to view its
            individual SHAP explanation.
          </p>

        </div>
      )}

      {/* Explanation results */}

      {explanation && !loading && !error && (
        <>

          <p className="shap-class-label">
            Explained class: <strong>{predictedClass}</strong>
          </p>

          {/* Probability summary */}

          <div className="shap-summary-grid">

            <div className="shap-summary-card">
              <p>Baseline Probability</p>

              <strong>
                {(explanation.base_value * 100)
                  .toFixed(2)}%
              </strong>
            </div>

            <div className="shap-summary-card">
              <p>Predicted Probability</p>

              <strong>
                {(explanation.predicted_probability * 100)
                  .toFixed(2)}%
              </strong>
            </div>

            <div className="shap-summary-card">
              <p>Reconstructed Probability</p>

              <strong>
                {(explanation.reconstructed_probability * 100)
                  .toFixed(2)}%
              </strong>
            </div>

          </div>

          {/* SHAP contribution chart */}

          <div className="shap-chart-container">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={chartData}
                layout="vertical"
                margin={{
                  top: 15,
                  right: 25,
                  left: 10,
                  bottom: 15,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e5e7eb"
                />

                <XAxis
                  type="number"
                  domain={[
                    -maxContribution * 1.15,
                    maxContribution * 1.15,
                  ]}
                  tick={{
                    fontSize: 11,
                    fill: "#6b7280",
                  }}
                  tickFormatter={(value) =>
                    `${(Number(value) * 100).toFixed(1)}`
                  }
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={145}
                  tick={{
                    fontSize: 11,
                    fill: "#475467",
                  }}
                />

                <Tooltip
                  formatter={(value) => [
                    `${(Number(value) * 100).toFixed(2)} pp`,
                    "SHAP Contribution",
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                  }}
                />

                <ReferenceLine
                  x={0}
                  stroke="#9ca3af"
                  strokeWidth={1.5}
                />

                <Bar
                  dataKey="contribution"
                  barSize={24}
                  radius={[4, 4, 4, 4]}
                >

                  {chartData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={
                        item.contribution >= 0
                          ? "#32945a"
                          : "#e89b75"
                      }
                    />
                  ))}

                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

          {/* Legend */}

          <div className="shap-chart-legend">

            <div>
              <span className="shap-positive" />
              Positive contribution
            </div>

            <div>
              <span className="shap-negative" />
              Negative contribution
            </div>

          </div>

          <p className="disclaimer">
            Contributions are measured in percentage
            points relative to the baseline probability
            of the explained class.
          </p>

          {/* Mathematical verification */}

          <div className="shap-verification">

            {explanation.additivity_verified ? (
              <ShieldCheck size={26} />
            ) : (
              <AlertCircle size={26} />
            )}

            <div>

              <h3>
                {explanation.additivity_verified
                  ? "Mathematical Additivity Verified"
                  : "Additivity Verification Failed"}
              </h3>

              <p>
                {(explanation.base_value * 100).toFixed(2)}%
                {" + ("}
                {(totalContribution * 100).toFixed(2)} pp
                {") ≈ "}
                {(explanation.reconstructed_probability * 100)
                  .toFixed(2)}%
              </p>

            </div>

          </div>

          <p className="disclaimer">
            SHAP explains model behaviour.
            It does not establish causation or
            verified real-world wildfire risk.
          </p>

        </>
      )}

    </section>
  );
}
