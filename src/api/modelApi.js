// src/api/modelApi.js
// API layer: swap BASE_URL to your FastAPI endpoint in production.
// All prediction calls currently return simulated responses.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || null;

/**
 * Simulate a realistic server delay.
 */
function simulateDelay(ms = 1200) {
  return new Promise((resolve) => setTimeout(resolve, ms + Math.random() * 400));
}

/**
 * Generate a realistic simulated prediction result based on inputs.
 * When no backend URL is configured, this provides smart, deterministic
 * outputs so visitors see sensible results matching their inputs.
 */
function simulatePrediction(model, inputs = {}) {
  const cfg = model.predictionConfig;

  // 1. Customer Churn
  if (model.id === 'customer-churn') {
    let score = 0.35;
    const tenure = Number(inputs.tenure || 12);
    const monthly = Number(inputs.monthly_charges || 65);
    const contract = inputs.contract || 'Month-to-month';
    const techSupport = inputs.tech_support || 'No';
    const payment = inputs.payment_method || 'Electronic check';

    if (contract === 'Month-to-month') score += 0.28;
    if (contract === 'Two year') score -= 0.25;
    if (tenure < 6) score += 0.18;
    else if (tenure > 36) score -= 0.22;
    if (monthly > 80) score += 0.12;
    if (techSupport === 'No') score += 0.08;
    if (payment === 'Electronic check') score += 0.10;

    const prob = Math.min(0.96, Math.max(0.04, score + (Math.random() * 0.06 - 0.03)));
    return {
      type: 'probability',
      probability: prob,
      label: prob >= cfg.threshold ? cfg.positiveLabel : cfg.negativeLabel,
      confidence: 0.78 + Math.random() * 0.18,
      disclaimer: true,
    };
  }

  // 2. House Price Prediction
  if (model.id === 'house-price') {
    const area = Number(inputs.area || 1800);
    const bedrooms = Number(inputs.bedrooms || 3);
    const bathrooms = Number(inputs.bathrooms || 2);
    const yearBuilt = Number(inputs.year_built || 2005);
    const lot = Number(inputs.lot_size || 6000);
    const neighborhood = inputs.neighborhood || 'Good';
    const condition = inputs.condition || 'Good';

    let base = area * 175 + bedrooms * 14000 + bathrooms * 16000 + lot * 3.5 + (yearBuilt - 1970) * 900;
    const nMult = neighborhood === 'Premium' ? 1.45 : neighborhood === 'Good' ? 1.15 : neighborhood === 'Average' ? 0.95 : 0.78;
    const cMult = condition === 'Excellent' ? 1.18 : condition === 'Good' ? 1.05 : condition === 'Fair' ? 0.92 : 0.75;
    const price = Math.round((base * nMult * cMult) / 1000) * 1000;

    return {
      type: 'currency',
      value: price,
      currency: cfg.currency,
      lowerBound: Math.round((price * 0.95) / 1000) * 1000,
      upperBound: Math.round((price * 1.05) / 1000) * 1000,
      disclaimer: true,
    };
  }

  // 3. Iris Classification
  if (model.id === 'iris-classification') {
    const pl = Number(inputs.petal_length || 4.0);
    const pw = Number(inputs.petal_width || 1.2);

    let idx = 1; // default Versicolor
    let p0 = 0.05, p1 = 0.85, p2 = 0.10;

    if (pl < 2.5) {
      idx = 0; // Setosa
      p0 = 0.98; p1 = 0.015; p2 = 0.005;
    } else if (pl >= 4.8 || pw >= 1.7) {
      idx = 2; // Virginica
      p0 = 0.005; p1 = 0.085; p2 = 0.91;
    } else {
      idx = 1; // Versicolor
      p0 = 0.02; p1 = 0.88; p2 = 0.10;
    }

    return {
      type: 'multiclass',
      predictedClass: cfg.classes[idx],
      probabilities: [
        { name: cfg.classes[0].name, probability: p0 },
        { name: cfg.classes[1].name, probability: p1 },
        { name: cfg.classes[2].name, probability: p2 },
      ],
      disclaimer: true,
    };
  }

  // 4. Spam Detection
  if (model.id === 'spam-detection') {
    const text = String(inputs.message || '').toLowerCase();
    const spamWords = ['free', 'win', 'winner', 'cash', 'prize', 'urgent', 'claim', 'lottery', 'crypto', 'congratulations', 'click here', 'call now', 'guaranteed', 'selected', '100%', 'wire', 'viagra', 'credit', 'act now', '$'];
    let matches = 0;
    spamWords.forEach((word) => {
      if (text.includes(word)) matches++;
    });

    const isSpam = matches >= 2 || (matches >= 1 && text.length < 80);
    const prob = isSpam
      ? Math.min(0.99, 0.78 + matches * 0.07)
      : Math.max(0.02, 0.12 - (text.length > 30 ? 0.06 : 0));

    return {
      type: 'probability',
      probability: prob,
      label: prob >= cfg.threshold ? cfg.positiveLabel : cfg.negativeLabel,
      confidence: 0.82 + Math.random() * 0.15,
      disclaimer: true,
    };
  }

  // 5. Student Performance
  if (model.id === 'student-performance') {
    const study = Number(inputs.study_hours || 10);
    const attendance = Number(inputs.attendance || 80);
    const prev = Number(inputs.previous_grade || 70);
    const parent = inputs.parental_education || "Bachelor's";
    const internet = inputs.internet_access || 'Yes';

    let score = 25 + study * 0.85 + (attendance * 0.32) + (prev * 0.32);
    if (parent === 'PhD' || parent === "Master's") score += 4;
    if (internet === 'Yes') score += 3;
    const finalScore = Math.min(99.5, Math.max(35, Math.round(score * 10) / 10));

    return {
      type: 'score',
      value: finalScore,
      max: cfg.scoreMax,
      disclaimer: true,
    };
  }

  return { type: 'unknown', disclaimer: true };
}

/**
 * Request a prediction for the given model and input values.
 * When a backend URL is set, it posts to /api/predict/{modelId}.
 * Otherwise, a simulated result is returned after a short delay.
 */
export async function predict(model, inputs) {
  if (BASE_URL) {
    const response = await fetch(`${BASE_URL}/api/predict/${model.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || 'Prediction failed. Please try again.');
    }
    return response.json();
  }

  // ── Simulated mode ──────────────────────────────────
  await simulateDelay();
  return simulatePrediction(model, inputs);
}

/**
 * Fetch all models from the backend (unused in simulation mode).
 */
export async function fetchModels() {
  if (!BASE_URL) return null;
  const response = await fetch(`${BASE_URL}/api/models`);
  if (!response.ok) throw new Error('Failed to fetch models.');
  return response.json();
}

