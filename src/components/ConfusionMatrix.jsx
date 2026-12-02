// src/components/ConfusionMatrix.jsx
export default function ConfusionMatrix({ matrix }) {
  const { TP, FP, FN, TN } = matrix;
  const total = TP + FP + FN + TN;

  const cells = [
    { label: 'True Positive', value: TP, bg: 'bg-cyan-500/20', text: 'text-cyan-300', border: 'border-cyan-500/30' },
    { label: 'False Positive', value: FP, bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
    { label: 'False Negative', value: FN, bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
    { label: 'True Negative', value: TN, bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500/30' },
  ];

  return (
    <div className="bg-[#0f1320] rounded-xl border border-[#1e2d45] p-5">
      <h4 className="text-sm font-semibold text-[#94a3b8] mb-4">Confusion Matrix</h4>

      {/* Matrix axis labels */}
      <div className="relative">
        <div className="text-center text-xs text-[#64748b] mb-2 font-medium">Predicted</div>
        <div className="flex gap-2 mb-1">
          <div className="w-20 flex-shrink-0" /> {/* spacer for y-axis */}
          <div className="flex-1 text-center text-xs text-[#64748b]">Positive</div>
          <div className="flex-1 text-center text-xs text-[#64748b]">Negative</div>
        </div>

        <div className="flex gap-2">
          {/* Y-axis label */}
          <div className="w-20 flex-shrink-0 flex flex-col items-end justify-around text-xs text-[#64748b]">
            <div className="[writing-mode:vertical-lr] rotate-180 text-center font-medium pr-2" style={{ height: '100%' }}>
              Actual
            </div>
          </div>

          {/* 2×2 grid */}
          <div className="flex-1 grid grid-cols-2 gap-2">
            {cells.map((cell) => (
              <div
                key={cell.label}
                className={`rounded-lg border ${cell.bg} ${cell.border} p-3 text-center`}
              >
                <div className={`text-xl font-bold ${cell.text}`}>{cell.value.toLocaleString()}</div>
                <div className="text-xs text-[#64748b] mt-1">{cell.label}</div>
                <div className="text-xs text-[#475569] mt-0.5">
                  {((cell.value / total) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

