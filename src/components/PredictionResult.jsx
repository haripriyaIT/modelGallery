// src/components/PredictionResult.jsx
import { useEffect, useState } from 'react';

function formatCurrency(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
}

function ProbabilityResult({ result }) {
  const hasProbability = typeof result.probability === 'number';
  const hasConfidence = typeof result.confidence === 'number';
  const pct = hasProbability ? Math.round(result.probability * 100) : null;
  const isPositive = hasProbability
    ? result.probability >= 0.5
    : ['malignant', 'spam', 'phishing', 'defective'].includes(
        String(result.label || '').toLowerCase()
      );
  const color = isPositive ? 'from-red-500 to-rose-600' : 'from-emerald-500 to-teal-600';
  const bgColor = isPositive ? 'bg-red-500/10 border-red-500/25' : 'bg-emerald-500/10 border-emerald-500/25';
  const textColor = isPositive ? 'text-red-400' : 'text-emerald-400';

  return (
    <div className={`rounded-xl border p-6 ${bgColor} text-center`}>
      <p className="text-sm font-medium text-[#94a3b8] mb-3">Prediction</p>
      <p className={`text-3xl font-bold mb-1 ${textColor}`}>{result.label}</p>
      {hasConfidence && (
        <p className="text-sm text-[#64748b] mb-5">
          Confidence: <span className="text-white font-semibold">{Math.round(result.confidence * 100)}%</span>
        </p>
      )}
      {/* Probability bar */}
      {hasProbability && (
        <div className="max-w-xs mx-auto">
          <div className="flex justify-between text-xs text-[#64748b] mb-1.5">
            <span>0%</span>
            <span className="font-medium text-white">{pct}%</span>
            <span>100%</span>
          </div>
          <div className="h-3 bg-[#1e2d45] rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-1000 ease-out`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-[#64748b] mt-2">Probability of positive outcome</p>
        </div>
      )}
    </div>
  );
}

function CurrencyResult({ result }) {
  return (
    <div className="rounded-xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 p-6 text-center">
      <p className="text-sm font-medium text-[#94a3b8] mb-3">Estimated Value</p>
      <p className="text-4xl font-bold gradient-text mb-2">
        {formatCurrency(result.value, result.currency)}
      </p>
      <p className="text-sm text-[#64748b]">
        Range:{' '}
        <span className="text-white">
          {formatCurrency(result.lowerBound, result.currency)} – {formatCurrency(result.upperBound, result.currency)}
        </span>
      </p>
    </div>
  );
}

function MulticlassResult({ result }) {
  const sorted = [...result.probabilities].sort((a, b) => b.probability - a.probability);

  return (
    <div className="rounded-xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 p-6">
      <p className="text-sm font-medium text-[#94a3b8] mb-2 text-center">Predicted Class</p>
      <div className="text-center mb-5">
        <p className="text-2xl font-bold text-white">{result.predictedClass.name}</p>
        <p className="text-sm text-[#94a3b8] mt-1">{result.predictedClass.description}</p>
      </div>
      <div className="space-y-2.5">
        {sorted.map((item) => (
          <div key={item.name}>
            <div className="flex justify-between text-xs mb-1 text-[#94a3b8]">
              <span>{item.name}</span>
              <span className="font-semibold text-white">{(item.probability * 100).toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-[#1e2d45] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${item.probability * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScoreResult({ result }) {
  const pct = (result.value / result.max) * 100;
  const color = pct >= 70 ? 'from-emerald-500 to-teal-500' : pct >= 50 ? 'from-amber-500 to-orange-500' : 'from-red-500 to-rose-500';
  const textColor = pct >= 70 ? 'text-emerald-400' : pct >= 50 ? 'text-amber-400' : 'text-red-400';
  const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F';

  return (
    <div className="rounded-xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 p-6 text-center">
      <p className="text-sm font-medium text-[#94a3b8] mb-3">Predicted Score</p>
      <div className="flex items-end justify-center gap-3 mb-4">
        <p className="text-5xl font-bold gradient-text">{result.value}</p>
        <p className="text-xl text-[#64748b] pb-1">/ {result.max}</p>
        <p className={`text-2xl font-bold pb-1 ${textColor}`}>{grade}</p>
      </div>
      <div className="max-w-xs mx-auto">
        <div className="h-3 bg-[#1e2d45] rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-1000 ease-out`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function PredictionResult({ result, explanation }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, [result]);

  if (!result) return null;

  return (
    <div className={`space-y-4 transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      {result.type === 'probability' && <ProbabilityResult result={result} />}
      {result.type === 'currency' && <CurrencyResult result={result} />}
      {result.type === 'multiclass' && <MulticlassResult result={result} />}
      {result.type === 'score' && <ScoreResult result={result} />}

      {explanation && (
        <div className="rounded-lg bg-[#0f1320] border border-[#1e2d45] p-4">
          <p className="text-xs text-[#64748b] leading-relaxed">
            <span className="text-[#94a3b8] font-medium">About this prediction · </span>
            {explanation}
          </p>
        </div>
      )}

      {result.disclaimer && (
        <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3">
          <p className="text-xs text-amber-400/80">
            <span className="font-semibold">Demo Mode · </span>
            This result is simulated for demonstration purposes. Connect a FastAPI backend to get real model predictions.
          </p>
        </div>
      )}
    </div>
  );
}

