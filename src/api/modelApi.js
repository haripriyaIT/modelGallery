// src/api/modelApi.js
// API layer communicating with the FastAPI backend.

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function getBaseUrl() {
  if (!BASE_URL) {
    throw new Error(
      'Backend API URL is not configured. Set VITE_API_BASE_URL (e.g. http://localhost:8000) in your .env file.'
    );
  }
  return BASE_URL;
}

async function parseErrorMessage(response, fallback) {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail)) {
      return data.detail
        .map((item) => item?.msg || JSON.stringify(item))
        .join('; ');
    }
    if (typeof data?.message === 'string') return data.message;
  } catch {
    // Ignore non-JSON error bodies and fall back to status text
  }
  return response.statusText ? `${fallback} (${response.status} ${response.statusText})` : fallback;
}

/**
 * Request a prediction from the FastAPI backend for the given model and inputs.
 */
export async function predict(model, inputs) {
  const baseUrl = getBaseUrl();

  let response;
  try {
    response = await fetch(`${baseUrl}/api/predict/${model.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs }),
    });
  } catch {
    throw new Error(
      `Unable to reach the prediction backend at ${baseUrl}. Please ensure the FastAPI server is running.`
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Prediction request failed.');
    throw new Error(message);
  }

  return response.json();
}

/**
 * Fetch available models from the FastAPI backend.
 */
export async function fetchModels() {
  const baseUrl = getBaseUrl();

  let response;
  try {
    response = await fetch(`${baseUrl}/api/models`);
  } catch {
    throw new Error(
      `Unable to reach the backend at ${baseUrl}. Please ensure the FastAPI server is running.`
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Failed to fetch models.');
    throw new Error(message);
  }

  return response.json();
}

/**
 * Fetch real sample data for Breast Cancer prediction.
 */
export async function fetchBreastCancerSamples() {
  const baseUrl = getBaseUrl();

  let response;
  try {
    response = await fetch(
      `${baseUrl}/api/predict/breast-cancer/samples`
    );
  } catch {
    throw new Error(
      'Unable to reach the backend. Please ensure the FastAPI server is running.'
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      'Failed to fetch sample data.'
    );
    throw new Error(message);
  }

  return response.json();
}

/**
 * Fetch evaluation metrics for the Breast Cancer Prediction model.
 */
export async function fetchBreastCancerMetrics() {
  const baseUrl = getBaseUrl();

  let response;
  try {
    response = await fetch(`${baseUrl}/api/models/breast-cancer/metrics`);
  } catch {
    throw new Error(
      `Unable to reach the backend at ${baseUrl}. Please ensure the FastAPI server is running.`
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      'Failed to fetch Breast Cancer evaluation metrics.'
    );
    throw new Error(message);
  }

  return response.json();
}
