
import { useState } from "react";
import { Brain } from "lucide-react";

import PredictionForm from
  "../components/forms/PredictionForm";

import PredictionResult from
  "../components/cards/PredictionResult";

import SHAPExplanationChart from
  "../components/charts/SHAPExplanationChart";

import {
  predictFire,
  explainPrediction,
} from "../services/api";

import type {
  PredictionRequest,
  PredictionResponse,
  SHAPExplanationResponse,
} from "../types/api";

export default function Prediction() {

  // Prediction states

  const [result, setResult] =
    useState<PredictionResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // SHAP explanation states

  const [explanation, setExplanation] =
    useState<SHAPExplanationResponse | null>(null);

  const [shapLoading, setShapLoading] =
    useState(false);

  const [shapError, setShapError] =
    useState("");

  // Generate prediction and explanation

  async function handlePrediction(
    data: PredictionRequest
  ) {

    setLoading(true);
    setError("");
    setResult(null);

    setExplanation(null);
    setShapError("");
    setShapLoading(false);

    try {

      // Generate model prediction

      const response = await predictFire(data);

      setResult(response);

      // Generate SHAP explanation

      setShapLoading(true);

      try {

        const shapResponse =
          await explainPrediction(data);

        setExplanation(shapResponse);

      } catch (error) {

        setShapError(
          error instanceof Error
            ? error.message
            : "Unable to generate SHAP explanation."
        );

      } finally {

        setShapLoading(false);

      }

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Prediction failed."
      );

    } finally {

      setLoading(false);

    }
  }

  // Reset prediction and explanation

  function handleReset() {

    setResult(null);
    setError("");

    setExplanation(null);
    setShapError("");

  }

  return (
    <section className="overview">

      {/* Page heading */}

      <div className="dashboard-heading">

        <div className="page-heading">

          <h1>Fire Prediction</h1>

          <p>
            Analyze environmental observations
            using machine learning and explainable AI.
          </p>

        </div>

        <div className="workspace-label">

          <Brain size={17} />

          Random Forest

        </div>

      </div>

      {/* Prediction workspace */}

      <div className="prediction-grid">

        <PredictionForm
          onPredict={handlePrediction}
          onReset={handleReset}
          loading={loading}
        />

        <PredictionResult
          result={result}
          loading={loading && !result}
          error={error}
        />

      </div>

      {/* Individual SHAP explanation */}

      <SHAPExplanationChart
        explanation={explanation}
        loading={shapLoading}
        error={shapError}
      />

      {/* Project disclaimer */}

      <p className="disclaimer">
        Educational research prototype.
        Model predictions and explanations are not
        operational wildfire warnings.
      </p>

    </section>
  );
}
