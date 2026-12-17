import {
  Activity,
  LoaderCircle,
  Info,
} from "lucide-react";

import type { PredictionResponse } from "../../types/api";

interface PredictionResultProps {
  result: PredictionResponse | null;
  loading: boolean;
  error: string;
}

export default function PredictionResult({
  result,
  loading,
  error,
}: PredictionResultProps) {

  const fireProbability =
    (result?.fire_probability ?? 0) * 100;

  const noFireProbability =
    (result?.no_fire_probability ?? 0) * 100;

  const circumference = 2 * Math.PI * 65;

  const offset =
    circumference * (1 - fireProbability / 100);

  const isFire = result?.prediction === 1;

  return (
    <section className="chart-card">

      <div className="chart-heading">
        <h2>Prediction Results</h2>
        <p>Random Forest classification output</p>
      </div>

      {/* Circular probability visualization */}

      <div className="probability-chart">

        <svg
          viewBox="0 0 200 200"
          role="img"
          aria-label={
            result
              ? `Fire-class estimate ${fireProbability.toFixed(2)} percent`
              : "No prediction available"
          }
        >

          <circle
            cx="100"
            cy="100"
            r="65"
            fill="none"
            stroke="#eaf1ec"
            strokeWidth="16"
          />

          {result && fireProbability > 0 && (
            <circle
              cx="100"
              cy="100"
              r="65"
              fill="none"
              stroke={isFire ? "#e87943" : "#32945a"}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 100 100)"
              className="probability-ring"
            />
          )}

          <text
            x="100"
            y="98"
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="#142a16"
          >
            {result
              ? `${fireProbability.toFixed(1)}%`
              : "—"}
          </text>

          <text
            x="100"
            y="120"
            textAnchor="middle"
            fontSize="10"
            fill="#6b7280"
          >
            Fire-class estimate
          </text>

        </svg>

      </div>

      {/* Loading state */}

      {loading && (
        <div className="result-state" role="status">
          <LoaderCircle size={28} className="spinner" />
          <h3>Processing Prediction</h3>
          <p>Waiting for the trained model.</p>
        </div>
      )}

      {/* Empty state */}

      {!result && !loading && !error && (
        <div className="result-state">
          <Activity size={28} />
          <h3>Awaiting Prediction</h3>
          <p>Submit environmental parameters to begin.</p>
        </div>
      )}

      {/* Error state */}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {/* Classification result */}

      {result && (
        <div
          className={`result-state ${
            isFire ? "fire-result" : "no-fire-result"
          }`}
          role="status"
        >
          <Activity size={28} />
          <h3>{result.classification}</h3>
          <p>Predicted model classification</p>
        </div>
      )}

      {/* Detailed model output */}

      <div className="result-details">

        <div className="result-detail">
          <span>Fire probability</span>
          <strong>
            {result
              ? `${fireProbability.toFixed(2)}%`
              : "—"}
          </strong>
        </div>

        <div className="result-detail">
          <span>No-fire probability</span>
          <strong>
            {result
              ? `${noFireProbability.toFixed(2)}%`
              : "—"}
          </strong>
        </div>

        <div className="result-detail">
          <span>Classification</span>
          <strong>
            {result?.classification ?? "—"}
          </strong>
        </div>

        <div className="result-detail">
          <span>Selected model</span>
          <strong>Random Forest</strong>
        </div>

      </div>

      <div className="prediction-note">
        <Info size={18} />
        <p>
          These probabilities are model estimates,
          not verified real-world wildfire probabilities.
        </p>
      </div>

    </section>
  );
}