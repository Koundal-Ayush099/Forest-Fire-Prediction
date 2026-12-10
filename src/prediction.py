import pandas as pd
import joblib
import math

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_PATH = BASE_DIR / "models" / "best_pipeline.pkl"

# Load the model first
model = joblib.load(MODEL_PATH)

# Verify model loading
print("Model loaded successfully!")
print("Model Path:", MODEL_PATH)
print("Model Type:", type(model).__name__)

# Extract preprocessing components
preprocessor = model.named_steps["preprocessor"]

region_encoder = preprocessor.named_transformers_["categorical"]

VALID_REGIONS = region_encoder.categories_[0].tolist()

print("Supported Regions:", VALID_REGIONS)
def predict_fire(temperature, humidity, wind_speed,
                 rainfall, region):

    # Input validation
    values = [temperature, humidity, wind_speed, rainfall]

    if not all(math.isfinite(v) for v in values):
        raise ValueError("Invalid numerical input")

    if not 0 <= humidity <= 100:
        raise ValueError("Humidity must be between 0 and 100")

    if wind_speed < 0 or rainfall < 0:
        raise ValueError("Values cannot be negative")

    if region not in VALID_REGIONS:
        raise ValueError("Invalid region")

    # Create input DataFrame
    input_data = pd.DataFrame([{
        "Temperature": temperature,
        "RH": humidity,
        "Ws": wind_speed,
        "Rain": rainfall,
        "Region": region
    }])

    # Model prediction
    prediction = model.predict(input_data)[0]

    probabilities = model.predict_proba(input_data)[0]

    class_index = list(model.classes_).index(1)

    fire_probability = probabilities[class_index]

    return {
        "prediction": int(prediction),
        "classification": "Fire" if prediction == 1 else "No Fire",
        "fire_probability": round(float(fire_probability), 4),
        "no_fire_probability": round(
            1 - float(fire_probability), 4
        )
    }
if __name__ == "__main__":

    data = joblib.load(
        BASE_DIR / "data" / "processed" / "training_data.pkl"
    )

    sample = data["X_train"].iloc[0]

    result = predict_fire(
        temperature=sample["Temperature"],
        humidity=sample["RH"],
        wind_speed=sample["Ws"],
        rainfall=sample["Rain"],
        region=sample["Region"]
    )

    print("Supported Regions:", VALID_REGIONS)
    print("Prediction Result:", result)