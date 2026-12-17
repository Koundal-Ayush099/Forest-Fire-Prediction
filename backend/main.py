
import json
import pandas as pd

from pathlib import Path
from functools import lru_cache
from time import perf_counter

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.logger import logger

from backend.schemas import (
    PredictionRequest,
    PredictionResponse
)

from src.prediction import (
    predict_fire,
    VALID_REGIONS,
    model
)

from src.explainability import ModelExplainer


# ==========================================
# DIRECTORY CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]

RESULTS_DIR = BASE_DIR / "results" / "metrics"


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Forest Fire Prediction API",
    description=(
        "Machine Learning based Forest Fire Prediction "
        "and Explainable AI"
    ),
    version="1.1.0"
)


# ==========================================
# REQUEST LOGGING AND EXCEPTION HANDLING
# ==========================================

@app.middleware("http")
async def log_requests(request: Request, call_next):

    start_time = perf_counter()

    try:

        response = await call_next(request)

    except Exception:

        logger.exception(
            "Unhandled error: %s %s",
            request.method,
            request.url.path
        )

        response = JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"}
        )

    execution_time = perf_counter() - start_time

    logger.info(
        "%s %s | Status: %s | Duration: %.4f seconds",
        request.method,
        request.url.path,
        response.status_code,
        execution_time
    )

    return response


# ==========================================
# CORS CONFIGURATION
# ==========================================

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


# ==========================================
# CACHED SHAP EXPLANATION ENGINE
# ==========================================

@lru_cache(maxsize=1)
def get_explainer():
    return ModelExplainer()


# ==========================================
# 1. HOME ENDPOINT
# ==========================================

@app.get("/", tags=["General"])
def home():

    return {
        "message": "Forest Fire Prediction API",
        "status": "online"
    }


# ==========================================
# 2. HEALTH CHECK ENDPOINT
# ==========================================

@app.get("/health", tags=["General"])
def health():

    return {
        "status": "healthy"
    }


# ==========================================
# 3. SUPPORTED REGIONS ENDPOINT
# ==========================================

@app.get("/regions", tags=["General"])
def get_regions():

    return {
        "regions": VALID_REGIONS
    }


# ==========================================
# 4. PREDICTION ENDPOINT
# ==========================================

@app.post(
    "/predict",
    response_model=PredictionResponse,
    tags=["Prediction"]
)
def prediction(request: PredictionRequest):

    if request.region not in VALID_REGIONS:

        raise HTTPException(
            status_code=422,
            detail="Unsupported region"
        )

    result = predict_fire(
        temperature=request.temperature,
        humidity=request.humidity,
        wind_speed=request.wind_speed,
        rainfall=request.rainfall,
        region=request.region
    )

    return result


# ==========================================
# 5. MODEL METRICS ENDPOINT
# ==========================================

@app.get("/metrics", tags=["Analytics"])
def get_metrics():

    file_path = RESULTS_DIR / "model_metrics.json"

    if not file_path.exists():

        raise HTTPException(
            status_code=503,
            detail="Model metrics are unavailable"
        )

    with open(file_path, "r", encoding="utf-8") as file:

        metrics = json.load(file)

    return metrics


# ==========================================
# 6. FEATURE IMPORTANCE ENDPOINT
# ==========================================

@app.get("/feature-importance", tags=["Explainability"])
def get_feature_importance():

    file_path = RESULTS_DIR / "feature_importance.csv"

    if not file_path.exists():

        raise HTTPException(
            status_code=503,
            detail="Feature importance is unavailable"
        )

    df = pd.read_csv(file_path)

    return {
        "model": "Random Forest",
        "method": "Impurity-based feature importance",
        "features": df.to_dict(orient="records")
    }


# ==========================================
# 7. MODEL INFORMATION ENDPOINT
# ==========================================

@app.get("/model-info", tags=["Model Information"])
def get_model_info():

    classifier = model.named_steps["classifier"]

    return {
        "project": "Forest Fire Prediction",

        "model": "Random Forest",

        "algorithm": type(classifier).__name__,

        "model_type": "Binary Classification",

        "framework": "Scikit-learn",

        "parameters": {
            "n_estimators": classifier.n_estimators,
            "max_depth": classifier.max_depth,
            "min_samples_split": classifier.min_samples_split,
            "min_samples_leaf": classifier.min_samples_leaf,
            "max_features": classifier.max_features
        },

        "features": model.feature_names_in_.tolist(),

        "supported_regions": VALID_REGIONS,

        "classes": {
            "0": "No Fire",
            "1": "Fire"
        },

        "intended_use": "Educational research prototype"
    }


# ==========================================
# 8. SHAP EXPLANATION ENDPOINT
# ==========================================

@app.post("/explain", tags=["Explainability"])
def explain_prediction(request: PredictionRequest):

    # Validate the supported region

    if request.region not in VALID_REGIONS:

        raise HTTPException(
            status_code=422,
            detail="Unsupported region"
        )

    # Construct model-compatible input

    record = pd.DataFrame([{
        "Temperature": request.temperature,
        "RH": request.humidity,
        "Ws": request.wind_speed,
        "Rain": request.rainfall,
        "Region": request.region
    }])

    # Retrieve the cached SHAP engine

    explainer = get_explainer()

    # Generate individual prediction explanation

    explanation = explainer.explain(record)

    return explanation


