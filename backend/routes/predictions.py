# backend/routes/predictions.py
import logging
import traceback
from typing import Any
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from services.breast_cancer import get_breast_cancer_samples, predict_breast_cancer
from services.model_loader import ModelLoadError, ModelNotFoundError, load_artifact

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/predict", tags=["Predictions"])


# ── Request Schemas ───────────────────────────────────────────────────────────

class BreastCancerRequest(BaseModel):
    inputs: dict[str, Any]


class CastingDefectRequest(BaseModel):
    inputs: dict[str, Any]


class SpamDetectionInputs(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000)


class SpamDetectionRequest(BaseModel):
    inputs: SpamDetectionInputs


class HandwrittenNumberRequest(BaseModel):
    inputs: dict[str, Any]


class PhishingDetectionRequest(BaseModel):
    inputs: dict[str, Any]


# ── Helpers ───────────────────────────────────────────────────────────────────

def _handle_model_error(exc: Exception) -> None:
    if isinstance(exc, ModelNotFoundError):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        )
    if isinstance(exc, ModelLoadError):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )
    if isinstance(exc, ValueError):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )
    logger.exception("Unhandled error in prediction route")
    traceback.print_exc()
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail=f"{type(exc).__name__}: {exc}",
    )


# ── Separate Prediction Routes for the 5 Actual ML Models ─────────────────────

@router.get("/breast-cancer/samples")
def get_breast_cancer_samples_route() -> dict[str, Any]:
    try:
        return {"samples": get_breast_cancer_samples()}
    except Exception as exc:
        _handle_model_error(exc)


@router.post("/breast-cancer")
def predict_breast_cancer_route(payload: BreastCancerRequest) -> dict[str, Any]:
    try:
        return predict_breast_cancer(payload.inputs)
    except Exception as exc:
        _handle_model_error(exc)


@router.post("/casting-defect")
def predict_casting_defect(payload: CastingDefectRequest) -> dict[str, Any]:
    try:
        load_artifact("casting_defect_model.pkl")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Model 'casting_defect_model.pkl' loaded, but image preprocessing and inference pipeline are not yet configured.",
        )
    except HTTPException:
        raise
    except Exception as exc:
        _handle_model_error(exc)


@router.post("/spam-detection")
def predict_spam(payload: SpamDetectionRequest) -> dict[str, Any]:
    try:
        load_artifact("spam_model.pkl")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Model 'spam_model.pkl' loaded, but text vectorizer pipeline is not yet configured.",
        )
    except HTTPException:
        raise
    except Exception as exc:
        _handle_model_error(exc)


@router.post("/handwritten-number")
def predict_handwritten_number(payload: HandwrittenNumberRequest) -> dict[str, Any]:
    try:
        load_artifact("handwritten_number_model.pkl")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Model 'handwritten_number_model.pkl' loaded, but digit preprocessing and inference pipeline are not yet configured.",
        )
    except HTTPException:
        raise
    except Exception as exc:
        _handle_model_error(exc)


@router.post("/phishing-detection")
def predict_phishing_detection(payload: PhishingDetectionRequest) -> dict[str, Any]:
    try:
        load_artifact("phishing_model.pkl")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Model 'phishing_model.pkl' loaded, but URL feature extraction and inference pipeline are not yet configured.",
        )
    except HTTPException:
        raise
    except Exception as exc:
        _handle_model_error(exc)


@router.post("/{model_id}")
def predict_unknown_model(model_id: str) -> None:
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Unknown model ID '{model_id}'.",
    )
