// src/pages/ModelDetailPage.jsx
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getModelById } from '../data/models';
import { predict, fetchBreastCancerSamples, fetchBreastCancerMetrics } from '../api/modelApi';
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

const VIRIDIS_STOPS = [
  [0.0, [68, 1, 84]],     // #440154
  [0.25, [59, 82, 139]],  // #3b528b
  [0.5, [33, 145, 140]],  // #21918c
  [0.75, [94, 201, 98]],  // #5ec962
  [1.0, [253, 231, 37]],  // #fde725
];

function getViridisColor(t) {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < VIRIDIS_STOPS.length - 1; i++) {
    const [t0, c0] = VIRIDIS_STOPS[i];
    const [t1, c1] = VIRIDIS_STOPS[i + 1];
    if (clamped >= t0 && clamped <= t1) {
      const f = (clamped - t0) / (t1 - t0);
      const r = Math.round(c0[0] + f * (c1[0] - c0[0]));
      const g = Math.round(c0[1] + f * (c1[1] - c0[1]));
      const b = Math.round(c0[2] + f * (c1[2] - c0[2]));
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
  return 'rgb(253, 231, 37)';
}

function BreastCancerPerformance({ metrics, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="bg-[#131929] border border-[#1e2d45] rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-4 min-h-[260px]">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-[#1e2d45]" />
          <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 spinner" />
        </div>
        <p className="text-sm text-[#94a3b8]">Loading Breast Cancer evaluation metrics…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/5 border border-red-500/25 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-red-400 font-medium mb-1">Failed to Load Evaluation Metrics</p>
          <p className="text-sm text-red-400/70">{error}</p>
        </div>
        <button type="button" onClick={onRetry} className="btn-secondary text-xs px-4 py-2 self-start sm:self-auto">
          Retry
        </button>
      </div>
    );
  }

  if (!metrics) return null;

  const report = metrics.classification_report;
  const weighted = report.weighted_avg;
  const macro = report.macro_avg;
  const matrix = metrics.confusion_matrix;
  const maxVal = Math.max(...matrix.flat(), 1);
  const ticks = [maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0];
  const classLabels = [
    { id: '0', name: metrics.class_mapping['0'] },
    { id: '1', name: metrics.class_mapping['1'] },
  ];

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Accuracy"
          value={`${metrics.accuracy_percent}%`}
          description={`Evaluated on ${metrics.test_samples} test samples`}
          highlight
        />
        <MetricCard
          label="Precision"
          value={weighted.precision.toFixed(2)}
          description="Weighted average"
        />
        <MetricCard
          label="Recall"
          value={weighted.recall.toFixed(2)}
          description="Weighted average"
        />
        <MetricCard
          label="F1 Score"
          value={weighted.f1_score.toFixed(2)}
          description="Weighted average"
        />
      </div>

      {/* Dataset Summary */}
      <div className="bg-[#0f1320] rounded-xl border border-[#1e2d45] px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[#94a3b8]">
            Test samples: <span className="text-white font-semibold">{metrics.test_samples}</span>
          </span>
          <span className="text-[#1e2d45]">|</span>
          <span className="text-[#94a3b8]">
            Class distribution:{' '}
            <span className="text-white font-semibold">Malignant {metrics.class_distribution.Malignant}</span>
            {', '}
            <span className="text-white font-semibold">Benign {metrics.class_distribution.Benign}</span>
          </span>
        </div>
        <span className="text-[#64748b]">0 = Malignant · 1 = Benign</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Confusion Matrix Heatmap (Viridis) */}
        <div className="bg-[#0f1320] rounded-xl border border-[#1e2d45] p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-[#94a3b8]">Confusion Matrix Heatmap</h4>
            <span className="text-[11px] text-[#64748b]">n = {metrics.test_samples}</span>
          </div>

          <div className="flex items-stretch gap-4">
            {/* Matrix + Axes */}
            <div className="flex-1 min-w-0">
              <div className="flex">
                {/* Y-Axis Title */}
                <div className="flex items-center justify-center pr-2">
                  <span className="text-xs font-medium text-[#64748b] [writing-mode:vertical-lr] rotate-180">
                    True Label
                  </span>
                </div>

                {/* Y-Axis Class Labels */}
                <div className="flex flex-col justify-around pr-3 text-right text-xs text-[#94a3b8] w-24 flex-shrink-0">
                  {classLabels.map((cls) => (
                    <div key={cls.id} className="leading-tight py-4">
                      <div className="font-semibold text-white">{cls.id}</div>
                      <div className="text-[11px] text-[#64748b]">{cls.name}</div>
                    </div>
                  ))}
                </div>

                {/* 2x2 Heatmap Grid */}
                <div className="flex-1 grid grid-cols-2 gap-1.5">
                  {matrix.map((row, rIdx) =>
                    row.map((val, cIdx) => {
                      const norm = val / maxVal;
                      const bgColor = getViridisColor(norm);
                      const isLightCell = norm >= 0.65;
                      return (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          style={{ backgroundColor: bgColor }}
                          className="rounded-lg p-5 flex flex-col items-center justify-center border border-white/10 transition-transform duration-200 hover:scale-[1.02]"
                          title={`True ${classLabels[rIdx].id} (${classLabels[rIdx].name}) / Predicted ${classLabels[cIdx].id} (${classLabels[cIdx].name}): ${val}`}
                        >
                          <span className={`text-2xl font-bold ${isLightCell ? 'text-[#0a0d14]' : 'text-white'}`}>
                            {val}
                          </span>
                          <span className={`text-[11px] mt-1 font-medium ${isLightCell ? 'text-[#0a0d14]/80' : 'text-white/80'}`}>
                            {((val / metrics.test_samples) * 100).toFixed(1)}%
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* X-Axis Class Labels & Title */}
              <div className="flex mt-2">
                <div className="w-[calc(1.5rem+6rem)] flex-shrink-0" />
                <div className="flex-1 grid grid-cols-2 gap-1.5 text-center text-xs">
                  {classLabels.map((cls) => (
                    <div key={cls.id} className="leading-tight">
                      <span className="font-semibold text-white">{cls.id}</span>{' '}
                      <span className="text-[#64748b]">({cls.name})</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex mt-1.5">
                <div className="w-[calc(1.5rem+6rem)] flex-shrink-0" />
                <div className="flex-1 text-center text-xs font-medium text-[#64748b]">
                  Predicted Label
                </div>
              </div>
            </div>

            {/* Viridis Colorbar */}
            <div className="flex items-stretch gap-1.5 pb-10 pt-1 flex-shrink-0">
              <div
                className="w-3.5 rounded-sm border border-[#1e2d45]"
                style={{
                  background: 'linear-gradient(to top, #440154, #3b528b, #21918c, #5ec962, #fde725)',
                }}
              />
              <div className="flex flex-col justify-between text-[10px] text-[#64748b] tabular-nums">
                {ticks.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Classification Report Table */}
        <div className="bg-[#0f1320] rounded-xl border border-[#1e2d45] p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold text-[#94a3b8] mb-4">Classification Report</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#1e2d45] text-[#64748b]">
                    <th className="py-2.5 pr-3 font-medium">Class</th>
                    <th className="py-2.5 px-3 font-medium text-right">Precision</th>
                    <th className="py-2.5 px-3 font-medium text-right">Recall</th>
                    <th className="py-2.5 px-3 font-medium text-right">F1 Score</th>
                    <th className="py-2.5 pl-3 font-medium text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e2d45]/60 text-[#cbd5e1] tabular-nums">
                  <tr>
                    <td className="py-3 pr-3 font-medium text-white">0 · {report.class_0.label}</td>
                    <td className="py-3 px-3 text-right">{report.class_0.precision.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">{report.class_0.recall.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">{report.class_0.f1_score.toFixed(2)}</td>
                    <td className="py-3 pl-3 text-right">{report.class_0.support}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-medium text-white">1 · {report.class_1.label}</td>
                    <td className="py-3 px-3 text-right">{report.class_1.precision.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">{report.class_1.recall.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">{report.class_1.f1_score.toFixed(2)}</td>
                    <td className="py-3 pl-3 text-right">{report.class_1.support}</td>
                  </tr>
                  <tr className="bg-[#131929]/60">
                    <td className="py-3 pr-3 font-medium text-[#94a3b8]">Macro Avg</td>
                    <td className="py-3 px-3 text-right">{macro.precision.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">{macro.recall.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">{macro.f1_score.toFixed(2)}</td>
                    <td className="py-3 pl-3 text-right text-[#64748b]">{metrics.test_samples}</td>
                  </tr>
                  <tr className="bg-[#131929]/60">
                    <td className="py-3 pr-3 font-medium text-cyan-300">Weighted Avg</td>
                    <td className="py-3 px-3 text-right font-semibold text-white">{weighted.precision.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-semibold text-white">{weighted.recall.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-semibold text-white">{weighted.f1_score.toFixed(2)}</td>
                    <td className="py-3 pl-3 text-right text-[#64748b]">{metrics.test_samples}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-[11px] text-[#64748b] mt-4 pt-3 border-t border-[#1e2d45]/60">
            Test set evaluation: {metrics.accuracy_percent}% overall accuracy across {metrics.test_samples} samples.
          </p>
        </div>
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
  const [sampleData, setSampleData] = useState(null);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [sampleError, setSampleError] = useState(null);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(null);
  const [bcMetrics, setBcMetrics] = useState(null);
  const [bcMetricsLoading, setBcMetricsLoading] = useState(false);
  const [bcMetricsError, setBcMetricsError] = useState(null);

  const loadBreastCancerMetrics = async () => {
    setBcMetricsLoading(true);
    setBcMetricsError(null);
    try {
      const data = await fetchBreastCancerMetrics();
      setBcMetrics(data);
    } catch (e) {
      setBcMetricsError(e.message || 'Failed to load evaluation metrics.');
    } finally {
      setBcMetricsLoading(false);
    }
  };

  useEffect(() => {
    if (model?.id === 'breast-cancer' && tab === 'metrics' && !bcMetrics && !bcMetricsLoading) {
      loadBreastCancerMetrics();
    }
  }, [model?.id, tab]);

  if (!model) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-5">
        <div className="w-16 h-16 rounded-2xl bg-[#1a2235] border border-[#1e2d45] flex items-center justify-center mb-2">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleFetchSamples = async () => {
    setSampleLoading(true);
    setSampleError(null);
    setSelectedSampleIdx(null);
    try {
      const data = await fetchBreastCancerSamples();
      const samples = Array.isArray(data) ? data : (data?.samples ?? []);
      if (samples.length === 0) {
        setSampleError('No sample records were returned by the backend.');
        setSampleData(null);
      } else {
        setSampleData(samples);
      }
    } catch (e) {
      setSampleError(e.message || 'Failed to fetch sample data.');
      setSampleData(null);
    } finally {
      setSampleLoading(false);
    }
  };

  const handleSelectSample = (sample, idx) => {
    const rawInputs = sample?.inputs ?? {};
    const nextValues = Object.fromEntries(
      model.inputs.map((field) => [field.id, rawInputs[field.id] ?? ''])
    );
    setValues(nextValues);
    setErrors({});
    setSelectedSampleIdx(idx);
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
              className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${tab === t.id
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
              <div className="flex items-center justify-between mb-1 gap-2">
                <h2 className="text-lg font-semibold text-white">Input Features</h2>
                <div className="flex items-center gap-2">
                  {model.id === 'breast-cancer' && (
                    <button
                      type="button"
                      onClick={handleFetchSamples}
                      disabled={sampleLoading}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/20 hover:text-cyan-300 transition-all cursor-pointer shadow-sm active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                      title="Fetch real sample records from the backend"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      <span>{sampleLoading ? 'Loading Samples…' : 'Generate Sample Data'}</span>
                    </button>
                  )}
                  {model.sampleValues && (
                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/20 hover:text-cyan-300 transition-all cursor-pointer shadow-sm active:scale-95"
                      title="Pre-fill form with realistic sample values"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2l2 7h7l-6 4 2 7-5-4-5 4 2-7-6-4h7z" />
                      </svg>
                      <span>Try Sample Data</span>
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-[#64748b] mb-5">
                {model.id === 'breast-cancer'
                  ? 'Fill in the fields below or click "Generate Sample Data" to load a real sample.'
                  : 'Fill in the fields below or click "Try Sample Data" to test immediately.'}
              </p>

              {model.id === 'breast-cancer' && sampleLoading && (
                <div className="mb-4 rounded-xl bg-[#0f1320] border border-[#1e2d45] px-4 py-3 text-xs text-[#94a3b8]">
                  Fetching sample records from backend…
                </div>
              )}

              {model.id === 'breast-cancer' && sampleError && (
                <div className="mb-4 rounded-xl bg-red-500/5 border border-red-500/25 px-4 py-3 text-xs text-red-400">
                  {sampleError}
                </div>
              )}

              {model.id === 'breast-cancer' && sampleData && sampleData.length > 0 && (
                <div className="mb-5 rounded-xl bg-[#0f1320] border border-[#1e2d45] p-3.5">
                  <p className="text-xs font-medium text-[#94a3b8] mb-2.5">
                    Select a sample record to populate the 30 input features:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sampleData.map((sample, idx) => {
                      const isSelected = selectedSampleIdx === idx;
                      return (
                        <button
                          key={sample.id ?? idx}
                          type="button"
                          onClick={() => handleSelectSample(sample, idx)}
                          className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                              : 'bg-[#131929] border-[#1e2d45] text-[#94a3b8] hover:border-cyan-500/35 hover:text-white'
                          }`}
                        >
                          Sample {idx + 1}
                          {sample.actual_label ? ` (${sample.actual_label})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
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
            {model.id === 'breast-cancer' ? (
              <BreastCancerPerformance
                metrics={bcMetrics}
                loading={bcMetricsLoading}
                error={bcMetricsError}
                onRetry={loadBreastCancerMetrics}
              />
            ) : (
              <>
                {model.metrics.type === 'classification' && (
                  <ClassificationMetrics metrics={model.metrics} />
                )}
                {model.metrics.type === 'regression' && (
                  <RegressionMetrics metrics={model.metrics} />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

