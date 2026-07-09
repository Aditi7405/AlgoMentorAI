# complexity_ml.py
import pickle
import os
from complexity_features import extract_features

MODEL_PATH = "complexity_model.pkl"
FEATURE_COLUMNS = [
    "num_loops", "max_loop_depth", "num_conditionals",
    "has_recursion", "num_recursive_calls",
    "uses_extra_structure", "uses_sort",
]

_model = None

def _load_model():
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                "complexity_model.pkl not found. Run train_complexity_model.py first."
            )
        with open(MODEL_PATH, "rb") as f:
            _model = pickle.load(f)
    return _model


def predict_complexity_ml(code: str):
    features = extract_features(code)
    if features is None:
        return {"error": "Code could not be parsed. Please check for syntax errors."}

    model = _load_model()
    feature_vector = [[features[col] for col in FEATURE_COLUMNS]]

    prediction = model.predict(feature_vector)[0]
    probabilities = model.predict_proba(feature_vector)[0]
    confidence = round(max(probabilities) * 100, 1)

    return {
        "predicted_complexity": prediction,
        "confidence": confidence,
        "features_detected": features,
    }