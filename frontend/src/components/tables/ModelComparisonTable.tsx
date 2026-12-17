import type {
  MetricsResponse,
  ModelMetrics,
} from "../../types/api";

interface ModelComparisonTableProps {
  metrics: MetricsResponse;
}

const metricRows: {
  label: string;
  key: keyof ModelMetrics;
  percentage: boolean;
}[] = [
  { label: "Accuracy", key: "accuracy", percentage: true },
  { label: "Precision", key: "precision", percentage: true },
  { label: "Recall", key: "recall", percentage: true },
  { label: "F1 Score", key: "f1_score", percentage: true },
  { label: "ROC-AUC", key: "roc_auc", percentage: false },
  {
    label: "Average Precision",
    key: "average_precision",
    percentage: false,
  },
  { label: "Log Loss", key: "log_loss", percentage: false },
];

export default function ModelComparisonTable({
  metrics,
}: ModelComparisonTableProps) {

  const rf = metrics["Random Forest"];
  const xgb = metrics["XGBoost"];

  function format(value: number, percentage: boolean) {
    return percentage
      ? `${(value * 100).toFixed(2)}%`
      : value.toFixed(4);
  }

  return (
    <section className="chart-card">

      <div className="chart-heading">
        <h2>Detailed Model Evaluation</h2>
        <p>Random Forest and XGBoost test-set results</p>
      </div>

      <div className="table-wrapper">

        <table className="metrics-table">

          <thead>
            <tr>
              <th>Evaluation Metric</th>
              <th>Random Forest</th>
              <th>XGBoost</th>
            </tr>
          </thead>

          <tbody>

            {metricRows.map((metric) => {

              const rfValue = rf[metric.key];
              const xgbValue = xgb[metric.key];

              const rfBetter = metric.key === "log_loss"
                ? rfValue < xgbValue
                : rfValue > xgbValue;

              const xgbBetter = metric.key === "log_loss"
                ? xgbValue < rfValue
                : xgbValue > rfValue;

              return (
                <tr key={metric.key}>

                  <td>{metric.label}</td>

                  <td className={rfBetter ? "best-metric" : ""}>
                    {format(rfValue, metric.percentage)}
                  </td>

                  <td className={xgbBetter ? "best-metric" : ""}>
                    {format(xgbValue, metric.percentage)}
                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

      <p className="disclaimer">
        Green values indicate the better result for each
        metric. Lower Log Loss is better.
      </p>

    </section>
  );
}