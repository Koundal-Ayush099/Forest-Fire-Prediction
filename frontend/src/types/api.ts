// Backend health

export interface HealthResponse {
  status: string;
}

// Supported regions

export interface RegionsResponse {
  regions: string[];
}

// Prediction input

export interface PredictionRequest {
  temperature: number;
  humidity: number;
  wind_speed: number;
  rainfall: number;
  region: string;
}

// Prediction output

export interface PredictionResponse {
  prediction: 0 | 1;
  classification: "Fire" | "No Fire";
  fire_probability: number;
  no_fire_probability: number;
}

// Model evaluation metrics

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  average_precision: number;
  log_loss: number;
}

export interface MetricsResponse {
  "Random Forest": ModelMetrics;
  "XGBoost": ModelMetrics;
}

// Feature importance

export interface FeatureImportanceResponse {
  model: string;
  method: string;
  features: Record<string, string | number>[];
}

// Model information

export interface ModelInfoResponse {
  project: string;
  model: string;
  algorithm: string;
  model_type: string;
  framework: string;
  parameters: Record<string, string | number | null>;
  features: string[];
  supported_regions: string[];
  classes: Record<string, string>;
  intended_use: string;
}
// SHAP feature contribution

export interface SHAPFeature {
  feature: string;
  shap_value: number;
}

// SHAP explanation response

export interface SHAPExplanationResponse {
  model: string;
  method: string;
  prediction: 0 | 1;
  base_value: number;
  predicted_probability: number;
  reconstructed_probability: number;
  additivity_verified: boolean;
  features: SHAPFeature[];
}