import { useEffect, useState } from "react";
import { Brain, BarChart3 } from "lucide-react";

import ModelComparisonChart from
  "../components/charts/ModelComparisonChart";

import ModelComparisonTable from
  "../components/tables/ModelComparisonTable";

import { getMetrics } from "../services/api";

import type { MetricsResponse } from "../types/api";

export default function Analytics() {

  const [metrics, setMetrics] =
    useState<MetricsResponse | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function loadMetrics() {
      try {

        const data = await getMetrics();

        if (active) {
          setMetrics(data);
        }

      } catch {

        if (active) {
          setError("Unable to load model metrics.");
        }

      }
    }

    void loadMetrics();

    return () => {
      active = false;
    };

  }, []);

  return (
    <section className="overview">

      <div className="dashboard-heading">

        <div className="page-heading">
          <h1>Model Analytics</h1>

          <p>
            Evaluate and compare machine learning
            performance.
          </p>
        </div>

        <div className="workspace-label">
          <BarChart3 size={17} />
          Historical Evaluation
        </div>

      </div>

      {error && (
        <div className="analytics-message error" role="alert">
          {error}
        </div>
      )}

      {!metrics && !error && (
        <div className="analytics-message" role="status">
          Loading model analytics...
        </div>
      )}

      {metrics && (
        <>

          <div className="model-summary-grid">

            {(["Random Forest", "XGBoost"] as const)
              .map((name) => {

              const model = metrics[name];

              return (
                <article
                  className="chart-card"
                  key={name}
                >

                  <div className="model-summary-header">
                    <h2>{name}</h2>

                    <div className="stat-icon">
                      <Brain size={22} />
                    </div>
                  </div>

                  <p className="stat-description">
                    Test Accuracy
                  </p>

                  <h2 className="stat-value">
                    {(model.accuracy * 100).toFixed(2)}%
                  </h2>

                  <div className="feature-track">
                    <div
                      className="feature-fill"
                      style={{
                        width: `${model.accuracy * 100}%`,
                      }}
                    />
                  </div>

                  <div className="model-summary-details">

                    <div className="model-summary-row">
                      <span>ROC-AUC</span>

                      <strong>
                        {model.roc_auc.toFixed(4)}
                      </strong>
                    </div>

                    <div className="model-summary-row">
                      <span>F1 Score</span>

                      <strong>
                        {(model.f1_score * 100).toFixed(2)}%
                      </strong>
                    </div>

                    <div className="model-summary-row">
                      <span>Log Loss</span>

                      <strong>
                        {model.log_loss.toFixed(4)}
                      </strong>
                    </div>

                  </div>

                </article>
              );
            })}

          </div>

          <ModelComparisonChart metrics={metrics} />

          <ModelComparisonTable metrics={metrics} />

          <section className="chart-card">

            <div className="chart-heading">
              <h2>Model Selection</h2>
              <p>Evaluation summary</p>
            </div>

            <div className="model-selection-note">
              <Brain size={24} />

              <div>
                <h3>Random Forest</h3>

                <p>
                  Selected for this prototype based on
                  its test-set accuracy, recall, F1 score
                  and log loss.
                </p>
              </div>
            </div>

            <p className="disclaimer">
              These results are based on a limited historical
              dataset. Independent external validation is
              required before real-world deployment.
            </p>

          </section>

        </>
      )}

    </section>
  );
}