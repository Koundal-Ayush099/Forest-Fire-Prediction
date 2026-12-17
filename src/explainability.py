from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap


BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "models" / "best_pipeline.pkl"


class ModelExplainer:

    def __init__(self):

        self.pipeline = joblib.load(MODEL_PATH)

        self.preprocessor = self.pipeline.named_steps[
            "preprocessor"
        ]

        self.classifier = self.pipeline.named_steps[
            "classifier"
        ]

        self.feature_names = (
            self.preprocessor.get_feature_names_out()
        )

        self.explainer = shap.TreeExplainer(
            self.classifier,
            feature_perturbation="tree_path_dependent",
            model_output="raw"
        )

    def explain(self, record: pd.DataFrame):

        if len(record) != 1:
            raise ValueError(
                "Exactly one observation is required."
            )

        transformed = self.preprocessor.transform(record)

        if hasattr(transformed, "toarray"):
            transformed = transformed.toarray()

        transformed = np.asarray(transformed)

        probabilities = self.classifier.predict_proba(
            transformed
        )[0]

        prediction = self.classifier.predict(
            transformed
        )[0]

        class_index = (
            self.classifier.classes_.tolist().index(
                prediction
            )
        )

        shap_values = self.explainer.shap_values(
            transformed
        )

        if isinstance(shap_values, list):
            contributions = shap_values[class_index][0]
        else:
            contributions = shap_values[0, :, class_index]

        base_value = float(
            np.asarray(self.explainer.expected_value)[
                class_index
            ]
        )

        probability = float(probabilities[class_index])

        reconstructed = (
            base_value + float(np.sum(contributions))
        )

        if not np.isclose(
            reconstructed,
            probability,
            atol=1e-5,
            rtol=0
        ):
            raise RuntimeError(
                "SHAP additivity verification failed."
            )

        features = [
            {
                "feature": str(name),
                "shap_value": float(contribution)
            }
            for name, contribution in zip(
                self.feature_names,
                contributions,
                strict=True
            )
        ]

        return {
            "model": "Random Forest",
            "method": "TreeSHAP",
            "prediction": int(prediction),
            "base_value": base_value,
            "predicted_probability": probability,
            "reconstructed_probability": reconstructed,
            "additivity_verified": True,
            "features": features
        }