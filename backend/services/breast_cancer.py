# backend/services/breast_cancer.py
import math
from typing import Any
import numpy as np

from services.model_loader import load_artifact

BREAST_CANCER_MODEL_FILE = "breast_cancer_model.pkl"
BREAST_CANCER_SCALER_FILE = "breast_cancer_scaler.pkl"

# Canonical 30 feature names from the Breast Cancer Wisconsin (Diagnostic) dataset
BREAST_CANCER_FEATURE_NAMES = [
    "mean_radius",
    "mean_texture",
    "mean_perimeter",
    "mean_area",
    "mean_smoothness",
    "mean_compactness",
    "mean_concavity",
    "mean_concave_points",
    "mean_symmetry",
    "mean_fractal_dimension",
    "radius_error",
    "texture_error",
    "perimeter_error",
    "area_error",
    "smoothness_error",
    "compactness_error",
    "concavity_error",
    "concave_points_error",
    "symmetry_error",
    "fractal_dimension_error",
    "worst_radius",
    "worst_texture",
    "worst_perimeter",
    "worst_area",
    "worst_smoothness",
    "worst_compactness",
    "worst_concavity",
    "worst_concave_points",
    "worst_symmetry",
    "worst_fractal_dimension",
]

# Standard scikit-learn load_breast_cancer() encoding: 0 = Malignant, 1 = Benign
CLASS_LABELS = {
    0: "Malignant",
    1: "Benign",
}


def extract_feature_vector(inputs: dict[str, Any]) -> np.ndarray:
    """Validate and order the 30 numerical Breast Cancer Wisconsin features."""
    if "features" in inputs:
        raw = inputs["features"]
        if not isinstance(raw, list) or len(raw) != 30:
            raise ValueError("Input 'features' must be a list of exactly 30 numerical values.")
        values = [float(v) for v in raw]
    else:
        missing = [name for name in BREAST_CANCER_FEATURE_NAMES if name not in inputs]
        if missing:
            raise ValueError(
                f"Missing required Breast Cancer features ({len(missing)}): {', '.join(missing[:5])}"
                + ("..." if len(missing) > 5 else "")
            )
        values = [float(inputs[name]) for name in BREAST_CANCER_FEATURE_NAMES]

    if any(not math.isfinite(v) for v in values):
        raise ValueError("All 30 feature values must be finite numbers.")

    return np.asarray(values, dtype=np.float64).reshape(1, 30)


def predict_breast_cancer(inputs: dict[str, Any]) -> dict[str, Any]:
    """Scale features with the exact saved scaler and run Breast Cancer model inference."""
    X = extract_feature_vector(inputs)

    scaler = load_artifact(BREAST_CANCER_SCALER_FILE)
    model = load_artifact(BREAST_CANCER_MODEL_FILE)

 

    X_scaled = scaler.transform(X)
    raw_pred = model.predict(X_scaled)[0]

    if isinstance(raw_pred, (int, np.integer)):
        label = CLASS_LABELS.get(int(raw_pred), str(raw_pred))
    else:
        label_str = str(raw_pred).strip().lower()
        label = "Malignant" if label_str in ("0", "malignant", "m") else "Benign"

    result: dict[str, Any] = {
        "type": "probability",
        "label": label,
    }

    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(X_scaled)[0]
        classes = list(getattr(model, "classes_", [0, 1]))
        malignant_idx = 0
        for idx, cls in enumerate(classes):
            if str(cls).strip().lower() in ("0", "malignant", "m"):
                malignant_idx = idx
                break
        malignant_prob = float(probs[malignant_idx])
        confidence = float(np.max(probs))
        result["probability"] = malignant_prob
        result["confidence"] = confidence

    return result


def get_breast_cancer_samples(limit: int = 5) -> list[dict[str, Any]]:
    """Return real sample records from the Breast Cancer Wisconsin dataset."""
    from sklearn.datasets import load_breast_cancer

    dataset = load_breast_cancer()
    # Select a balanced mix of Malignant (0) and Benign (1) records
    malignant_indices = [i for i, t in enumerate(dataset.target) if int(t) == 0]
    benign_indices = [i for i, t in enumerate(dataset.target) if int(t) == 1]

    selected_indices: list[int] = []
    for idx_m, idx_b in zip(malignant_indices, benign_indices):
        if len(selected_indices) < limit:
            selected_indices.append(idx_m)
        if len(selected_indices) < limit:
            selected_indices.append(idx_b)
        if len(selected_indices) >= limit:
            break

    samples: list[dict[str, Any]] = []
    for sample_idx in selected_indices:
        row = dataset.data[sample_idx]
        target = int(dataset.target[sample_idx])
        samples.append(
            {
                "id": int(sample_idx),
                "actual_label": CLASS_LABELS.get(target, str(target)),
                "inputs": {
                    name: round(float(val), 6)
                    for name, val in zip(BREAST_CANCER_FEATURE_NAMES, row)
                },
            }
        )
    return samples


from sklearn.datasets import load_breast_cancer


def generate_breast_cancer_samples():
    dataset = load_breast_cancer()

    samples = []

    # 3 Malignant + 2 Benign samples
    for class_id, count in [(0, 3), (1, 2)]:
        class_indices = np.where(dataset.target == class_id)[0]

        selected_indices = np.linspace(
            0,
            len(class_indices) - 1,
            count,
            dtype=int
        )

        for index in selected_indices:
            row_index = class_indices[index]

            features = dataset.data[row_index]

            inputs = {
                name: float(value)
                for name, value in zip(
                    BREAST_CANCER_FEATURE_NAMES,
                    features
                )
            }

            samples.append({
                "inputs": inputs,
                "actual_label": CLASS_LABELS[class_id]
            })

    return samples