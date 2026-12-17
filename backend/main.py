
import json
import pandas as pd

from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from time import perf_counter
from fastapi import Request
from fastapi.responses import JSONResponse

from backend.logger import logger

from backend.schemas import (
    PredictionRequest,
    PredictionResponse
)

from src.prediction import predict_fire, VALID_REGIONS, model


# Directory configuration

BASE_DIR = Path(__file__).resolve().parents[1]

RESULTS_DIR = BASE_DIR / "results" / "metrics"


# FastAPI application

app = FastAPI(
    title="Forest Fire Prediction API",
    description="Machine Learning based Forest Fire Prediction",
    version="1.0.0"
)

# Request logging and exception handling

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


# CORS configuration

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


# Home endpoint

@app.get("/")
def home():
    return {
        "message": "Forest Fire Prediction API",
        "status": "online"
    }


# Health check endpoint

@app.get("/health")
def health():
    return {"status": "healthy"}


# Supported regions endpoint

@app.get("/regions")
def get_regions():
    return {
        "regions": VALID_REGIONS
    }


# Prediction endpoint

@app.post("/predict", response_model=PredictionResponse)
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


# Model metrics endpoint

@app.get("/metrics")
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

# Feature importance endpoint

@app.get("/feature-importance")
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

# Model information endpoint

@app.get("/model-info")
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


