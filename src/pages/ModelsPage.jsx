// src/pages/ModelsPage.jsx
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { models, SORT_OPTIONS } from '../data/models';
import ModelCard from '../components/ModelCard';
import WebThreads from '../components/WebThreads';

export default function ModelsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('performance_desc');

  const filtered = useMemo(() => {
    let list = [...models];

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.shortDescription.toLowerCase().includes(q) ||
          m.algorithm.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sort === 'performance_desc') {
      list.sort((a, b) => b.performanceScore - a.performanceScore);
    } else if (sort === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'newest') {
      list.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
    }

    return list;
  }, [search, sort]);

  return (
    <div className="min-h-screen relative pt-10 pb-20 px-5">
      {/* ── Background WebThreads ───────────────────────── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <WebThreads
          colors={["#10b981", "#94a3b8"]}
          coreColor="#ffffff"
          threadCount={6}
          speed={0.2}
          frequency={5}
          spread={0.18}
          taper={1}
          position={0.5}
          pinch={0.5}
          nodes={1}
          angle={0}
          glow={0.02}
          falloff={0.6}
          thickness={1.1}
          brightness={0.6}
          opacity={0.9}
          depth={0}
          pulses={0}
          fade={0}
          grain={0.05}
          mouseStrength={0.5}
          mirror={false}
          shimmer={false}
          intro={true}
          mouseInteraction={true}
          pulseOnClick={true}
        />
        {/* Subtle vignette/radial fade to keep text and cards readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0d14]/70 via-[#0a0d14]/40 to-[#0a0d14]/80 pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          className="inline-flex items-center gap-2.5 text-sm text-[#94a3b8] hover:text-white mb-6 group transition-colors py-1.5 px-3 rounded-lg bg-[#131929]/80 border border-[#1e2d45] hover:border-cyan-500/40 hover:bg-[#1a2235]"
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

        {/* Header */}
        <div className="mb-10 slide-up">
          <p className="section-label mb-2">Machine Learning Portfolio</p>
          <h1 className="text-4xl font-bold text-white mb-3">Explore Models</h1>
          <p className="text-[#94a3b8] max-w-xl">
            Browse, search, and interact with my trained machine learning models.
            Each model includes performance metrics and an interactive prediction interface.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8 fade-in">
          {/* Search */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search models, algorithms…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Sort */}
          <select
            className="input-field sm:w-48"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Count badge */}
        <div className="flex justify-end mb-6">
          <span className="text-xs text-[#64748b]">
            {filtered.length} model{filtered.length !== 1 ? 's' : ''} found
          </span>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filtered.map((model) => (
              <div key={model.id} className="slide-up h-full flex flex-col">
                <ModelCard model={model} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 text-[#64748b]">
            <div className="w-16 h-16 rounded-2xl bg-[#1a2235] border border-[#1e2d45] flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.8">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </div>
            <p className="text-lg font-medium text-[#94a3b8] mb-2">No models found</p>
            <p className="text-sm">Try adjusting your search or filters.</p>
            <button
              className="btn-secondary mt-6"
              onClick={() => setSearch('')}
            >
              Clear Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

