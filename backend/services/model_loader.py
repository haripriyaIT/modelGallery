# backend/services/model_loader.py
from pathlib import Path
import pickle
from typing import Any
import joblib

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
_artifact_cache: dict[str, Any] = {}


class ModelNotFoundError(FileNotFoundError):
    """Raised when a required trained model or scaler file is missing from backend/models."""


class ModelLoadError(RuntimeError):
    """Raised when a model or scaler file exists but cannot be deserialized."""


def _resolve_model_path(filename: str) -> Path:
    """Resolve an artifact path strictly inside backend/models."""
    candidate = (MODELS_DIR / filename).resolve()
    if candidate.parent != MODELS_DIR.resolve():
        raise ValueError("Invalid model artifact filename.")
    return candidate


def artifact_exists(filename: str) -> bool:
    """Return True if the artifact file exists in backend/models."""
    return _resolve_model_path(filename).is_file()


def load_artifact(filename: str) -> Any:
    """Load and cache a trained model or scaler from backend/models."""
    if filename in _artifact_cache:
        return _artifact_cache[filename]

    path = _resolve_model_path(filename)
    if not path.is_file():
        raise ModelNotFoundError(
            f"Trained artifact '{filename}' is not present in backend/models/. "
            "Place the trained .pkl file in backend/models/ to enable real predictions."
        )

    try:
        artifact = joblib.load(path)
    except Exception:
        try:
            with path.open("rb") as f:
                artifact = pickle.load(f)
        except Exception as exc:
            raise ModelLoadError(
                f"Failed to load artifact '{filename}': {exc}"
            ) from exc

    _artifact_cache[filename] = artifact
    return artifact
