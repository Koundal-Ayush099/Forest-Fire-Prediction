import pytest

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)
# Home API test

def test_home():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "online"


# Health API test

def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


# Regions API test

def test_regions():
    response = client.get("/regions")

    assert response.status_code == 200

    regions = response.json()["regions"]

    assert "Bejaia" in regions
    assert "Sidi-Bel Abbes" in regions


# Model metrics API test

def test_metrics():
    response = client.get("/metrics")

    assert response.status_code == 200

    data = response.json()

    assert "Random Forest" in data
    assert "XGBoost" in data


# Feature importance API test

def test_feature_importance():
    response = client.get("/feature-importance")

    assert response.status_code == 200
    assert len(response.json()["features"]) > 0


# Model information API test

def test_model_info():
    response = client.get("/model-info")

    assert response.status_code == 200
    assert response.json()["model"] == "Random Forest"
# Existing test input

TEST_INPUT = {
    "temperature": 24,
    "humidity": 65,
    "wind_speed": 10,
    "rainfall": 3,
    "region": "Bejaia"
}


def test_prediction():

    response = client.post(
        "/predict",
        json=TEST_INPUT
    )

    assert response.status_code == 200

    data = response.json()

    assert data["prediction"] in [0, 1]

    assert data["classification"] in [
        "Fire", "No Fire"
    ]

    assert 0 <= data["fire_probability"] <= 1

    assert 0 <= data["no_fire_probability"] <= 1

    assert (
        data["fire_probability"]
        + data["no_fire_probability"]
    ) == pytest.approx(1.0)
@pytest.mark.parametrize(
    "field, value",
    [
        ("humidity", 120),
        ("rainfall", -5),
        ("wind_speed", -10),
        ("region", "Unknown"),
        ("temperature", "abc")
    ]
)
def test_invalid_input(field, value):

    payload = TEST_INPUT.copy()
    payload[field] = value

    response = client.post(
        "/predict",
        json=payload
    )

    assert response.status_code == 422
def test_cors():

    response = client.options(
        "/predict",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type"
        }
    )

    assert response.status_code == 200

    assert (
        response.headers["access-control-allow-origin"]
        == "http://localhost:5173"
    )
def test_exception_handling(monkeypatch):

    def mock_prediction(**kwargs):
        raise RuntimeError("Simulated model error")

    monkeypatch.setattr(
        "backend.main.predict_fire",
        mock_prediction
    )

    response = client.post(
        "/predict",
        json=TEST_INPUT,
        headers={
            "Origin": "http://localhost:5173"
        }
    )

    assert response.status_code == 500

    assert response.json()["detail"] == (
        "Internal server error"
    )

    assert (
        response.headers["access-control-allow-origin"]
        == "http://localhost:5173"
    )

