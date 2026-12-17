
import math
import pytest

from fastapi.testclient import TestClient
from backend.main import app


client = TestClient(app)


@pytest.fixture
def valid_payload():
    return {
        "temperature": 24,
        "humidity": 65,
        "wind_speed": 10,
        "rainfall": 3,
        "region": "Bejaia"
    }


# Test 1: Explanation response

def test_explanation_response(valid_payload):

    response = client.post(
        "/explain",
        json=valid_payload
    )

    assert response.status_code == 200

    result = response.json()

    assert result["model"] == "Random Forest"
    assert result["method"] == "TreeSHAP"
    assert result["prediction"] in [0, 1]
    assert result["additivity_verified"] is True


# Test 2: SHAP mathematical additivity

def test_shap_additivity(valid_payload):

    response = client.post(
        "/explain",
        json=valid_payload
    )

    assert response.status_code == 200

    result = response.json()

    reconstructed = result["base_value"] + sum(
        feature["shap_value"]
        for feature in result["features"]
    )

    assert math.isclose(
        reconstructed,
        result["predicted_probability"],
        abs_tol=1e-5
    )


# Test 3: Prediction consistency

def test_prediction_consistency(valid_payload):

    prediction_response = client.post(
        "/predict",
        json=valid_payload
    )

    explanation_response = client.post(
        "/explain",
        json=valid_payload
    )

    assert prediction_response.status_code == 200
    assert explanation_response.status_code == 200

    prediction = prediction_response.json()
    explanation = explanation_response.json()

    assert (
        prediction["prediction"]
        == explanation["prediction"]
    )

    probability_key = (
        "fire_probability"
        if prediction["prediction"] == 1
        else "no_fire_probability"
    )

    assert math.isclose(
        prediction[probability_key],
        explanation["predicted_probability"],
        abs_tol=1e-4
    )


# Test 4: Encoded feature validation

def test_shap_features(valid_payload):

    response = client.post(
        "/explain",
        json=valid_payload
    )

    assert response.status_code == 200

    features = response.json()["features"]

    assert len(features) == 6

    for feature in features:
        assert isinstance(feature["feature"], str)
        assert math.isfinite(feature["shap_value"])


# Tests 5–9: Invalid input validation

@pytest.mark.parametrize(
    "field,value",
    [
        ("humidity", 120),
        ("rainfall", -5),
        ("wind_speed", -10),
        ("region", "Unknown"),
        ("temperature", "abc"),
    ]
)
def test_invalid_explanation_input(
    valid_payload,
    field,
    value
):

    valid_payload[field] = value

    response = client.post(
        "/explain",
        json=valid_payload
    )

    assert response.status_code == 422
