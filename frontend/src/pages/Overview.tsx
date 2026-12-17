
import { useEffect, useState } from "react";


import {
  Trees,
  Layers,
  Activity,
  Target,
  Plus,
  Brain,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";

import FeatureImportanceChart from
  "../components/charts/FeatureImportanceChart";

import ModelComparisonTable from
  "../components/tables/ModelComparisonTable";

import StatCard from "../components/cards/StatCard";

import ModelComparisonChart from
  "../components/charts/ModelComparisonChart";

import { getMetrics } from "../services/api";

import type { MetricsResponse } from "../types/api";

import type { Page } from
  "../components/layout/Sidebar";

interface OverviewProps {
  onNavigate: (page: Page) => void;
}

export default function Overview({
  onNavigate,
}: OverviewProps) {

  const [metrics, setMetrics] =
    useState<MetricsResponse | null>(null);

  const [error, setError] =
    useState<string | null>(null);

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

  const rf = metrics?.["Random Forest"];
  const xgb = metrics?.["XGBoost"];

  function percentage(value?: number) {
    return value === undefined
      ? "—"
      : `${(value * 100).toFixed(2)}%`;
  }

  return (
    <section className="overview">

      {/* Dashboard heading */}

      <div className="dashboard-heading">

        <div className="page-heading">
          <h1>Overview</h1>

          <p>
            Environmental intelligence and model analytics.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => onNavigate("Prediction")}
        >
          <Plus size={18} />
          New Prediction
        </button>

      </div>

      {/* Statistics cards */}

      <div className="stats-grid">

        <StatCard
          title="RF Accuracy"
          value={percentage(rf?.accuracy)}
          description="Random Forest · Test dataset"
          icon={<Trees size={21} />}
        />

        <StatCard
          title="XGB Accuracy"
          value={percentage(xgb?.accuracy)}
          description="XGBoost · Test dataset"
          icon={<Layers size={21} />}
        />

        <StatCard
          title="ROC-AUC"
          value={rf?.roc_auc.toFixed(4) ?? "—"}
          description="Random Forest"
          icon={<Activity size={21} />}
        />

        <StatCard
          title="F1 Score"
          value={percentage(rf?.f1_score)}
          description="Random Forest"
          icon={<Target size={21} />}
        />

      </div>

      {/* Loading and error states */}

      {error && (
        <div className="analytics-message error" role="alert">
          {error} Check your backend connection
          and refresh the page.
        </div>
      )}

      {!metrics && !error && (
        <div className="analytics-message" role="status">
          Loading model performance...
        </div>
      )}

   {/* Performance chart */}

{metrics && (
  <ModelComparisonChart metrics={metrics} />
)}

{/* Feature importance chart */}

<FeatureImportanceChart />

{/* Detailed model comparison table */}

{metrics && (
  <ModelComparisonTable metrics={metrics} />
)}

      {/* Workspace navigation */}

      <div className="section-heading">
        <h2>Explore your workspace</h2>
      </div>

      <div className="quick-grid">

        <button
          className="quick-card"
          onClick={() => onNavigate("Analytics")}
        >
          <div className="quick-icon">
            <BarChart3 size={22} />
          </div>

          <h3>Model Analytics</h3>

          <p>
            Explore detailed model evaluation metrics.
          </p>

          <ArrowUpRight size={18} />
        </button>

        <button
          className="quick-card"
          onClick={() => onNavigate("Explainability")}
        >
          <div className="quick-icon">
            <Brain size={22} />
          </div>

          <h3>Explainability</h3>

          <p>
            Explore environmental feature importance.
          </p>

          <ArrowUpRight size={18} />
        </button>

      </div>

      <p className="disclaimer">
        Educational research prototype.
        Not an operational wildfire warning system.
      </p>

    </section>
  );
}