// src/components/ModelCard.jsx
import { Link } from 'react-router-dom';
import PixelCard from './PixelCard';

const categoryColors = {
  Classification: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/25' },
  Regression: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  NLP: { bg: 'bg-teal-500/10', text: 'text-teal-300', border: 'border-teal-500/25' },
};

export default function ModelCard({ model }) {
  const catStyle = categoryColors[model.category] || categoryColors['Classification'];

  return (
    <PixelCard
      colors={['#ffffff', '#06b6d4', '#10b981']}
      glowColor="#06b6d4"
      shape="square"
      origin="center"
      gap={5}
      pixelSize={2}
      speed={35}
      revealDuration={600}
      spotlight={0.5}
      glow={0.5}
      opacity={0.35}
      fade={0.7}
      trigger="hover"
      radius={20}
      clickPulse={true}
      intro={false}
      theme="dark"
      className="group h-full"
    >
      <div className="p-6 flex flex-col gap-4 flex-1 h-full w-full justify-between">
        {/* Top row: icon + category */}
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#1a2235]/90 border border-[#1e2d45] flex items-center justify-center flex-shrink-0 group-hover:border-cyan-500/40 transition-colors duration-300 shadow-md">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="1.8">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${catStyle.bg} ${catStyle.text} ${catStyle.border} backdrop-blur-sm`}>
            {model.category}
          </span>
        </div>

        {/* Name + description */}
        <div className="flex-1 my-1">
          <h3 className="text-white font-semibold text-base mb-1.5 group-hover:text-cyan-300 transition-colors duration-200">
            {model.name}
          </h3>
          <p className="text-[#94a3b8] text-sm leading-relaxed line-clamp-2">
            {model.shortDescription}
          </p>
        </div>

        {/* Algorithm */}
        <div className="text-xs text-[#64748b] font-medium">
          <span className="text-[#475569]">Algorithm · </span>
          <span className="text-[#cbd5e1]">{model.algorithm}</span>
        </div>

        {/* Performance score */}
        <div className="bg-[#0f1320]/80 rounded-lg p-3 border border-[#1e2d45]/80 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-[#64748b]">{model.performanceLabel}</span>
            <span className="text-sm font-bold gradient-text">{model.performanceScore}%</span>
          </div>
          <div className="h-1.5 bg-[#1e2d45] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${model.performanceScore}%` }}
            />
          </div>
        </div>

        {/* CTA */}
        <Link
          to={`/models/${model.id}`}
          className="btn-primary w-full justify-center mt-2 group-hover:shadow-lg group-hover:shadow-cyan-500/25 transition-all duration-300 relative z-10"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          Explore Model
        </Link>
      </div>
    </PixelCard>
  );
}

