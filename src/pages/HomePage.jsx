// src/pages/HomePage.jsx
import { Link } from 'react-router-dom';
import { models } from '../data/models';
import MoltenMetal from '../components/MoltenMetal';
import StrokeText from '../components/StrokeText';

const stats = [
  { label: 'Total Models', value: models.length },
  { label: 'Model Categories', value: 3 },
  { label: 'Predictions Made', value: '10K+' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen relative">

      {/* ── Full-page MoltenMetal Background ───────────────── */}
      <div className="fixed inset-0 z-0">
        <MoltenMetal
          colors={["#06b6d4", "#10b981"]}
          coreColor="#ffffff"
          speed={0.35}
          scale={4}
          detail={3}
          glow={1.6}
          thickness={1}
          haze={0.75}
          opacity={0.85}
          intro={true}
          mouseInteraction={true}
          flareOnClick={true}
        />
        {/* Vignette overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,13,20,0.55)_100%)] pointer-events-none" />
      </div>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="relative z-10 pt-16 pb-8 px-5 flex items-center justify-center">

        <div className="relative max-w-4xl mx-auto text-center slide-up pointer-events-none">
          {/* Animated Stroke Heading */}
          <div className="mb-6 pointer-events-auto flex justify-center">
            <StrokeText
              text="Model Gallery"
              strokeColor="#10b981"
              fillColor="#ffffff"
              strokeStyle="solid"
              strokeWidth={1.4}
              dashLength={10}
              drawDuration={1.6}
              fillDelay={0.2}
              stagger={0.05}
              ease="power2.out"
              trigger="mount"
              fillMode="wipe"
              wipeFrom="left"
              fontSize={110}
              fontWeight={800}
              letterSpacing={-3}
              marching={false}
              hoverRedraw={true}
              shadow={false}
              shadowColor="#06b6d4"
            />
          </div>

          <p className="text-[#94a3b8] text-lg md:text-xl leading-relaxed mb-10 max-w-xl mx-auto drop-shadow-sm">
            Explore my machine learning projects. Experience predictions.
            Discover the power of data.
          </p>

          {/* CTA */}
          <div className="pointer-events-auto inline-block">
            <Link to="/models" className="btn-primary text-base px-8 py-3.5 inline-flex shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              Explore Models
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-sm mx-auto mt-14 pt-8 border-t border-[#1e2d45]/70 pointer-events-auto bg-[#0a0d14]/40 backdrop-blur-sm rounded-xl p-3 border border-[#1e2d45]/40">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-[#64748b] mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────── */}
      <section className="relative z-10 pt-6 pb-16 px-5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p className="section-label mb-2">Experience</p>
            <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { step: '01', title: 'Browse Models', desc: 'Explore trained ML models with performance metrics and clear descriptions.' },
              { step: '02', title: 'Enter Your Data', desc: 'Fill in the interactive form with dropdowns, sliders, and text fields.' },
              { step: '03', title: 'Get Predictions', desc: 'Receive instant predictions with confidence scores and visual explanations.' },
            ].map((item) => (
              <div key={item.step} className="bg-[#0a0d14]/60 backdrop-blur-md border border-[#1e2d45] rounded-xl p-6 hover:border-cyan-500/40 transition-colors duration-300">
                <div className="flex items-start gap-4">
                  <div>
                    <p className="text-xs font-bold text-cyan-400 mb-1">{item.step}</p>
                    <h3 className="text-white font-semibold mb-1.5 text-sm">{item.title}</h3>
                    <p className="text-[#94a3b8] text-xs leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
