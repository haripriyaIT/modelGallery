// src/pages/ModelDetailPage.jsx
import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getModelById } from '../data/models';
import { predict } from '../api/modelApi';
import InputField from '../components/InputField';
import PredictionResult from '../components/PredictionResult';
import MetricCard from '../components/MetricCard';
import ConfusionMatrix from '../components/ConfusionMatrix';
import Particles from '../components/Particles';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

// ── Tab definitions ─────────────────────────────────────
const TABS = [
  { id: 'predict', label: 'Predict', icon: null },
  { id: 'metrics', label: 'Performance', icon: null },
];

// ── Helpers ─────────────────────────────────────────────
function getInitialValues(inputs) {
  return Object.fromEntries(
    inputs.map((f) => [
      f.id,
      f.type === 'slider' ? (f.defaultValue ?? f.min) : '',
    ])
  );
}

function validateInputs(inputs, values) {
  const errors = {};
  for (const field of inputs) {
    if (field.required && (values[field.id] === '' || values[field.id] === undefined)) {
      errors[field.id] = 'This field is required.';
    }
    if (field.type === 'number' && values[field.id] !== '') {
      const v = Number(values[field.id]);
      if (field.min !== undefined && v < field.min) {
        errors[field.id] = `Minimum value is ${field.min}.`;
      }
      if (field.max !== undefined && v > field.max) {
        errors[field.id] = `Maximum value is ${field.max}.`;
      }
    }
  }
  return errors;
}

// ── Metrics Panel ────────────────────────────────────────
function ClassificationMetrics({ metrics }) {
  const radarData = [
    { metric: 'Accuracy', value: metrics.accuracy },
    { metric: 'Precision', value: metrics.precision },
    { metric: 'Recall', value: metrics.recall },
    { metric: 'F1 Score', value: metrics.f1Score },
    { metric: 'ROC-AUC', value: metrics.rocAuc ?? metrics.f1Score },
  ];

  return (
    <div className="space-y-6">
      {/* Metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Accuracy" value={`${metrics.accuracy}%`} description="Overall correct predictions" highlight />
        <MetricCard label="Precision" value={`${metrics.precision}%`} description="True positives / predicted positives" />
        <MetricCard label="Recall" value={`${metrics.recall}%`} description="True positives / actual positives" />
        <MetricCard label="F1 Score" value={`${metrics.f1Score}%`} description="Harmonic mean of precision & recall" />
        {metrics.rocAuc && (
          <MetricCard label="ROC-AUC" value={`${metrics.rocAuc}%`} description="Area under the ROC curve" />
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar chart */}
        <div className="bg-[#0f1320] rounded-xl border border-[#1e2d45] p-5">
          <h4 className="text-sm font-semibold text-[#94a3b8] mb-4">Metric Radar</h4>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData} outerRadius={80}>
              <PolarGrid stroke="#1e2d45" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Radar
                name="Score"
                dataKey="value"
                stroke="#06b6d4"
                fill="#10b981"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Confusion matrix */}
        {metrics.confusionMatrix && (
          <ConfusionMatrix matrix={metrics.confusionMatrix} />
        )}
      </div>
    </div>
  );
}

function RegressionMetrics({ metrics }) {
  const barData = [
    { name: 'MAE', value: metrics.mae },
    { name: 'RMSE', value: metrics.rmse },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="R² Score" value={`${metrics.r2Score}%`} description="Variance explained by the model" highlight />
        <MetricCard
          label="MAE"
          value={metrics.mae < 1000 ? metrics.mae.toFixed(2) : `$${(metrics.mae / 1000).toFixed(1)}K`}
          description="Mean Absolute Error"
        />
        <MetricCard
          label="MSE"
          value={metrics.mse < 1000 ? metrics.mse.toFixed(2) : `${(metrics.mse / 1_000_000).toFixed(2)}M`}
          description="Mean Squared Error"
        />
        <MetricCard
          label="RMSE"
          value={metrics.rmse < 1000 ? metrics.rmse.toFixed(2) : `$${(metrics.rmse / 1000).toFixed(1)}K`}
          description="Root Mean Squared Error"
        />
      </div>

      <div className="bg-[#0f1320] rounded-xl border border-[#1e2d45] p-5">
        <h4 className="text-sm font-semibold text-[#94a3b8] mb-4">Error Comparison</h4>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={barData} barSize={40}>
            <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{ background: '#131929', border: '1px solid #1e2d45', borderRadius: 8, color: '#e2e8f0', fontSize: 12 }}
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              <Cell fill="#06b6d4" />
              <Cell fill="#10b981" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────
export default function ModelDetailPage() {
  const { modelId } = useParams();
  const navigate = useNavigate();
  const model = getModelById(modelId);

  const [tab, setTab] = useState('predict');
  const [values, setValues] = useState(() => (model ? getInitialValues(model.inputs) : {}));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState(null);

  if (!model) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-5">
        <div className="w-16 h-16 rounded-2xl bg-[#1a2235] border border-[#1e2d45] flex items-center justify-center mb-2">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white">Model not found</h2>
        <p className="text-[#94a3b8]">The model you're looking for doesn't exist.</p>
        <button className="btn-primary" onClick={() => navigate('/models')}>Back to Models</button>
      </div>
    );
  }

  const handleChange = (fieldId, val) => {
    setValues((prev) => ({ ...prev, [fieldId]: val }));
    if (errors[fieldId]) {
      setErrors((prev) => { const e = { ...prev }; delete e[fieldId]; return e; });
    }
  };

  const handlePredict = async () => {
    const errs = validateInputs(model.inputs, values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setApiError(null);
    setLoading(true);
    setResult(null);
    try {
      const res = await predict(model, values);
      setResult(res);
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setValues(getInitialValues(model.inputs));
    setErrors({});
    setResult(null);
    setApiError(null);
  };

  const handleFillSample = () => {
    if (model.sampleValues) {
      setValues({ ...model.sampleValues });
      setErrors({});
    }
  };

  return (
    <div className="min-h-screen relative pt-10 pb-20 px-5">
      {/* ── Background Particles ───────────────────────── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Particles
          particleColors={["#06b6d4", "#84cc16", "#10b981"]}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={60}
          glow={0.25}
          twinkle={0.3}
          moveParticlesOnHover={true}
          hoverEffect="parallax"
          shape="square"
        />
        {/* Subtle vignette/radial fade to keep text and panels readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0d14]/75 via-[#0a0d14]/45 to-[#0a0d14]/85 pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Navigation & Back Button */}
        <div className="flex items-center gap-4 mb-6 fade-in">
          <button
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/models'))}
            className="inline-flex items-center gap-2 text-sm text-[#94a3b8] hover:text-white group transition-colors py-1.5 px-3 rounded-lg bg-[#131929]/80 border border-[#1e2d45] hover:border-cyan-500/40 hover:bg-[#1a2235]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform group-hover:-translate-x-1"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back</span>
          </button>

          <div className="flex items-center gap-2 text-sm text-[#64748b]">
            <Link to="/models" className="hover:text-white transition-colors">Models</Link>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span className="text-[#94a3b8]">{model.name}</span>
          </div>
        </div>

        {/* Model header */}
        <div className="bg-[#131929] border border-[#1e2d45] rounded-2xl p-6 md:p-8 mb-6 slide-up">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  {model.category}
                </span>
                {model.tags.slice(0, 2).map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-[#1a2235] text-[#64748b] border border-[#1e2d45]">
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{model.name}</h1>
              <p className="text-[#94a3b8] leading-relaxed mb-4">{model.fullDescription}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <span className="text-[#64748b]">Algorithm · </span>
                  <span className="text-white font-medium">{model.algorithm}</span>
                </div>
                <div>
                  <span className="text-[#64748b]">{model.performanceLabel} · </span>
                  <span className="font-semibold gradient-text">{model.performanceScore}%</span>
                </div>
              </div>
            </div>

            {/* Score circle */}
            <div className="flex-shrink-0">
              <div className="relative w-24 h-24">
                <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e2d45" strokeWidth="2" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke="url(#scoreGrad)" strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={`${model.performanceScore} ${100 - model.performanceScore}`}
                    strokeDashoffset="0"
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-white">{model.performanceScore}%</span>
                  <span className="text-[9px] text-[#64748b] text-center leading-tight">{model.performanceLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[#0f1320] border border-[#1e2d45] rounded-xl p-1 mb-6 w-fit">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                tab === t.id
                  ? 'bg-[#131929] text-white shadow-sm border border-[#1e2d45]'
                  : 'text-[#64748b] hover:text-white'
              }`}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Predict */}
        {tab === 'predict' && (
          <div className="grid lg:grid-cols-5 gap-6 fade-in">
            {/* Input form */}
            <div className="lg:col-span-3 bg-[#131929] border border-[#1e2d45] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-lg font-semibold text-white">Input Features</h2>
                {model.sampleValues && (
                  <button
                    type="button"
                    onClick={handleFillSample}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/20 hover:text-cyan-300 transition-all cursor-pointer shadow-sm active:scale-95"
                    title="Pre-fill form with realistic sample values"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2l2 7h7l-6 4 2 7-5-4-5 4 2-7-6-4h7z"/>
                    </svg>
                    <span>Try Sample Data</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-[#64748b] mb-5">
                Fill in the fields below or click "Try Sample Data" to test immediately.
              </p>

              <div className="space-y-4">
                {model.inputs.map((field) => (
                  <InputField
                    key={field.id}
                    field={field}
                    value={values[field.id]}
                    onChange={(val) => handleChange(field.id, val)}
                    error={errors[field.id]}
                  />
                ))}
              </div>

              <div className="flex gap-3 mt-6 pt-5 border-t border-[#1e2d45]">
                <button
                  className="btn-primary flex-1 justify-center py-3 disabled:opacity-60 disabled:cursor-not-allowed"
                  onClick={handlePredict}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg className="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                      </svg>
                      Generating…
                    </>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                      Generate Prediction
                    </>
                  )}
                </button>
                <button
                  className="btn-secondary px-4"
                  onClick={handleReset}
                  title="Reset inputs"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  Reset
                </button>
              </div>
            </div>

            {/* Result panel */}
            <div className="lg:col-span-2">
              {!result && !loading && !apiError && (
                <div className="bg-[#131929] border border-dashed border-[#1e2d45] rounded-2xl p-8 text-center h-full flex flex-col items-center justify-center gap-3 min-h-[300px]">
                  <div className="w-14 h-14 rounded-2xl bg-[#1a2235] border border-[#1e2d45] flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="1.8">
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                    </svg>
                  </div>
                  <p className="text-[#94a3b8] font-medium">Ready for Prediction</p>
                  <p className="text-xs text-[#64748b] max-w-[180px]">
                    Fill in the form and click "Generate Prediction" to see results.
                  </p>
                </div>
              )}

              {loading && (
                <div className="bg-[#131929] border border-[#1e2d45] rounded-2xl p-8 text-center min-h-[300px] flex flex-col items-center justify-center gap-4">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-2 border-[#1e2d45]" />
                    <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 spinner" />
                    <div className="absolute inset-2 rounded-full border-b-2 border-emerald-400 spinner" style={{ animationDirection: 'reverse', animationDuration: '0.6s' }} />
                  </div>
                  <p className="text-[#94a3b8] font-medium">Generating prediction…</p>
                  <p className="text-xs text-[#64748b]">Running model inference</p>
                </div>
              )}

              {apiError && (
                <div className="bg-red-500/5 border border-red-500/25 rounded-2xl p-6">
                  <p className="text-red-400 font-medium mb-1">Prediction Failed</p>
                  <p className="text-sm text-red-400/70">{apiError}</p>
                </div>
              )}

              {result && !loading && (
                <div className="space-y-4 fade-in">
                  <h3 className="text-sm font-semibold text-[#94a3b8]">Prediction Result</h3>
                  <PredictionResult result={result} explanation={model.predictionConfig.explanation} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Performance Metrics */}
        {tab === 'metrics' && (
          <div className="fade-in">
            {model.metrics.type === 'classification' && (
              <ClassificationMetrics metrics={model.metrics} />
            )}
            {model.metrics.type === 'regression' && (
              <RegressionMetrics metrics={model.metrics} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

