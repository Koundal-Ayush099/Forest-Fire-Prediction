import type {
  HealthResponse,
  RegionsResponse,
  MetricsResponse,
  FeatureImportanceResponse,
  ModelInfoResponse,
  PredictionRequest,
  PredictionResponse,
  SHAPExplanationResponse,
} from "../types/api";

// Backend URL

const API_BASE_URL = "http://127.0.0.1:8000";

// Reusable request function

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    options
  );

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status}`
    );
  }

  return (await response.json()) as T;
}

// Health endpoint

export function getHealth(signal?: AbortSignal) {
  return request<HealthResponse>(
    "/health",
    { signal }
  );
}

// Supported regions

export function getRegions() {
  return request<RegionsResponse>("/regions");
}

// Model metrics

export function getMetrics() {
  return request<MetricsResponse>("/metrics");
}

// Feature importance

export function getFeatureImportance() {
  return request<FeatureImportanceResponse>(
    "/feature-importance"
  );
}

// Model information

export function getModelInfo() {
  return request<ModelInfoResponse>("/model-info");
}

// Prediction endpoint

export function predictFire(data: PredictionRequest) {

  return request<PredictionResponse>(
    "/predict",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
}
// Individual SHAP explanation

export function explainPrediction(
  data: PredictionRequest
) {
  return request<SHAPExplanationResponse>(
    "/explain",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    }
  );
}