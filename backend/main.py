# backend/main.py
import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.predictions import router as predictions_router
from services.model_loader import artifact_exists

load_dotenv()

app = FastAPI(
    title="ModelSpace ML API",
    description="FastAPI inference backend for ModelSpace ML models.",
    version="1.0.0",
)

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]
env_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(default_origins + env_origins)),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MODEL_REGISTRY = [
    {
        "id": "breast-cancer",
        "name": "Breast Cancer Prediction",
        "category": "Classification",
        "algorithm": "SVM (GridSearchCV) + StandardScaler",
        "artifacts": ["breast_cancer_model.pkl", "breast_cancer_scaler.pkl"],
    },
    {
        "id": "casting-defect",
        "name": "Casting Defect Detection",
        "category": "Classification",
        "algorithm": "Trained Defect Classifier",
        "artifacts": ["casting_defect_model.pkl"],
    },
    {
        "id": "spam-detection",
        "name": "Email Spam Detection",
        "category": "NLP",
        "algorithm": "Naïve Bayes + TF-IDF",
        "artifacts": ["spam_model.pkl"],
    },
    {
        "id": "handwritten-number",
        "name": "Handwritten Number Prediction",
        "category": "Classification",
        "algorithm": "Trained Digit Classifier",
        "artifacts": ["handwritten_number_model.pkl"],
    },
    {
        "id": "phishing-detection",
        "name": "Phishing Website Detection",
        "category": "Classification",
        "algorithm": "Trained Phishing Classifier",
        "artifacts": ["phishing_model.pkl"],
    },
]


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "ModelSpace ML API"}


@app.get("/api/models")
def list_models() -> list[dict]:
    return [
        {
            "id": m["id"],
            "name": m["name"],
            "category": m["category"],
            "algorithm": m["algorithm"],
            "ready": all(artifact_exists(f) for f in m["artifacts"]),
        }
        for m in MODEL_REGISTRY
    ]


BREAST_CANCER_EVALUATION_METRICS = {
    "model_id": "breast-cancer",
    "model_name": "Breast Cancer Prediction",
    "test_samples": 171,
    "accuracy": 0.97,
    "accuracy_percent": 97,
    "class_mapping": {
        "0": "Malignant",
        "1": "Benign",
    },
    "class_distribution": {
        "Malignant": 66,
        "Benign": 105,
    },
    "classification_report": {
        "class_0": {
            "label": "Malignant",
            "precision": 1.00,
            "recall": 0.92,
            "f1_score": 0.96,
            "support": 66,
        },
        "class_1": {
            "label": "Benign",
            "precision": 0.95,
            "recall": 1.00,
            "f1_score": 0.98,
            "support": 105,
        },
        "macro_avg": {
            "precision": 0.98,
            "recall": 0.96,
            "f1_score": 0.97,
        },
        "weighted_avg": {
            "precision": 0.97,
            "recall": 0.97,
            "f1_score": 0.97,
        },
    },
    "confusion_matrix": [
        [61, 5],
        [0, 105],
    ],
}


@app.get("/api/models/breast-cancer/metrics")
def get_breast_cancer_metrics() -> dict:
    return BREAST_CANCER_EVALUATION_METRICS


app.include_router(predictions_router)
