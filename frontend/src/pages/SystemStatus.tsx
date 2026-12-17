import { useEffect, useState } from "react";
import {
  Activity,
  Brain,
  Layers,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import StatCard from "../components/cards/StatCard";

import {
  getHealth,
  getModelInfo,
} from "../services/api";

import type { ModelInfoResponse } from "../types/api";

const endpoints = [
  ["GET", "/", "API information"],
  ["GET", "/health", "Backend health"],
  ["GET", "/regions", "Supported regions"],
  ["GET", "/metrics", "Evaluation metrics"],
  ["GET", "/feature-importance", "Feature importance"],
  ["GET", "/model-info", "Model configuration"],
  ["POST", "/predict", "Model prediction"],
  ["POST", "/explain", "SHAP explanation"],
];

export default function SystemStatus() {

  const [health, setHealth] = useState("Checking");
  const [model, setModel] =
    useState<ModelInfoResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadStatus() {

      const [healthResult, modelResult] =
        await Promise.allSettled([
          getHealth(),
          getModelInfo(),
        ]);

      if (!active) return;

      setHealth(
        healthResult.status === "fulfilled"
          ? healthResult.value.status
          : "Disconnected"
      );

      setModel(
        modelResult.status === "fulfilled"
          ? modelResult.value
          : null
      );

      setLoading(false);
    }

    void loadStatus();

    return () => {
      active = false;
    };

  }, [refreshKey]);

  function refreshStatus() {
    setLoading(true);
    setHealth("Checking");
    setModel(null);
    setRefreshKey((value) => value + 1);
  }

  return (
    <section className="overview">

      <div className="dashboard-heading">

        <div className="page-heading">
          <h1>System Status</h1>
          <p>Monitor backend and model availability.</p>
        </div>

        <button
          className="secondary-button"
          onClick={refreshStatus}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "spinner" : ""}
          />
          Refresh Status
        </button>

      </div>

      <div className="explainability-stats">

        <StatCard
          title="Backend Health"
          value={
            health === "healthy" ? "Healthy" : health
          }
          description="FastAPI health endpoint"
          icon={<Activity size={21} />}
        />

        <StatCard
          title="Selected Model"
          value={model?.model ?? "—"}
          description="Machine learning pipeline"
          icon={<Brain size={21} />}
        />

        <StatCard
          title="Framework"
          value={model?.framework ?? "—"}
          description="Machine learning framework"
          icon={<Layers size={21} />}
        />

      </div>

      {!loading && !model && (
        <div className="analytics-message error" role="alert">
          Model information is unavailable.
          Check the backend connection.
        </div>
      )}

      {model && (
        <section className="chart-card">

          <div className="chart-heading">
            <h2>Model Configuration</h2>
            <p>Parameters retrieved from the backend.</p>
          </div>

          <div className="result-details">

            <div className="result-detail">
              <span>Algorithm</span>
              <strong>{model.algorithm}</strong>
            </div>

            {Object.entries(model.parameters).map(
              ([name, value]) => (
                <div className="result-detail" key={name}>
                  <span>
                    {name.replaceAll("_", " ")}
                  </span>
                  <strong>{String(value)}</strong>
                </div>
              )
            )}

            <div className="result-detail">
              <span>Input Features</span>
              <strong>{model.features.length}</strong>
            </div>

            <div className="result-detail">
              <span>Supported Regions</span>
              <strong>{model.supported_regions.length}</strong>
            </div>

          </div>

        </section>
      )}

      <section className="chart-card">

        <div className="chart-heading">
          <h2>API Endpoint Directory</h2>
          <p>Available routes in the FastAPI backend.</p>
        </div>

        <div className="table-wrapper">

          <table className="metrics-table">

            <thead>
              <tr>
                <th>Method</th>
                <th>Endpoint</th>
                <th>Purpose</th>
              </tr>
            </thead>

            <tbody>
              {endpoints.map(([method, route, description]) => (
                <tr key={route}>
                  <td>{method}</td>
                  <td>{route}</td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>

        <a
          className="primary-button"
          href="http://127.0.0.1:8000/docs"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open API Documentation
        </a>

      </section>

      <section className="chart-card">

        <div className="chart-heading">
          <h2>Backend Testing</h2>
          <p>Last verified automated test run.</p>
        </div>

        <div className="testing-summary">

          <div className="stat-icon">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h2>23 / 23 Tests Passed</h2>
            <p>API validation and exception handling.</p>
          </div>

        </div>

        <div className="feature-track">
          <div
            className="feature-fill"
            style={{ width: "100%" }}
          />
        </div>

        <p className="disclaimer">
          Recorded test results, not a live test execution.
        </p>

      </section>

    </section>
  );
}
