// src/components/MetricCard.jsx
export default function MetricCard({ label, value, unit = '', description, highlight = false }) {
  return (
    <div className={`rounded-xl p-5 border ${
      highlight
        ? 'bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 border-cyan-500/25'
        : 'bg-[#0f1320] border-[#1e2d45]'
    }`}>
      <p className="text-xs font-semibold text-[#64748b] uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-2xl font-bold mb-1 ${highlight ? 'gradient-text' : 'text-white'}`}>
        {value}<span className="text-sm font-medium text-[#64748b] ml-1">{unit}</span>
      </p>
      {description && (
        <p className="text-xs text-[#64748b] leading-relaxed mt-1">{description}</p>
      )}
    </div>
  );
}

