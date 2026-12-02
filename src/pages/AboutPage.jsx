// src/pages/AboutPage.jsx
const technologies = [
  { name: 'Python', icon: '🐍', desc: 'Primary language for model training and data processing' },
  { name: 'Machine Learning', icon: '🤖', desc: 'scikit-learn, XGBoost, and classical ML algorithms' },
  { name: 'Google Colab', icon: '☁️', desc: 'Cloud-based GPU training environment' },
  { name: 'FastAPI', icon: '⚡', desc: 'High-performance REST API backend for model serving' },
  { name: 'React', icon: '⚛️', desc: 'Modern component-based frontend framework' },
  { name: 'Pandas & NumPy', icon: '📊', desc: 'Data manipulation and numerical computation' },
];

const journey = [
  { year: '2023', event: 'Started learning Python and data science fundamentals' },
  { year: '2024 Q1', event: 'Completed first ML project — Iris Classification with SVM' },
  { year: '2024 Q2', event: 'Built regression models for real estate price estimation' },
  { year: '2024 Q3', event: 'Explored NLP with text classification and TF-IDF vectorization' },
  { year: '2024 Q4', event: 'Launched ModelSpace — a portfolio to showcase all projects' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 px-5">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12 slide-up">
          <p className="section-label mb-2">The Person Behind the Models</p>
          <h1 className="text-4xl font-bold text-white mb-3">About Me</h1>
        </div>

        {/* Profile card */}
        <div className="bg-[#131929] border border-[#1e2d45] rounded-2xl p-8 mb-8 slide-up">
          <div className="flex flex-col md:flex-row gap-7 items-start">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-5xl shadow-lg shadow-blue-500/20">
                  🧠
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-[#131929]" title="Available for opportunities" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-1">ML Enthusiast & Developer</h2>
              <p className="text-blue-400 font-medium text-sm mb-4">Machine Learning · Data Science · Python</p>
              <p className="text-[#94a3b8] leading-relaxed mb-4">
                I'm passionate about machine learning and building intelligent systems that solve real-world problems.
                My journey started with curiosity about how computers can learn from data, and it has since evolved
                into a deep fascination with the full ML lifecycle — from data preprocessing and feature engineering
                to model training, evaluation, and deployment.
              </p>
              <p className="text-[#94a3b8] leading-relaxed">
                Every model in this gallery was built, trained, and evaluated by me using real datasets.
                ModelSpace is my portfolio, designed to make my work accessible and interactive
                for recruiters, collaborators, and anyone curious about applied machine learning.
              </p>

              {/* Links */}
              <div className="flex flex-wrap gap-3 mt-6">
                <a
                  href="https://github.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.868-.013-1.703-2.782.604-3.369-1.341-3.369-1.341-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                  </svg>
                  GitHub
                </a>
                <a
                  href="https://linkedin.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Technologies */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-5">Tech Stack</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {technologies.map((tech) => (
              <div
                key={tech.name}
                className="bg-[#131929] border border-[#1e2d45] rounded-xl p-4 hover:border-blue-500/25 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{tech.icon}</span>
                  <span className="text-white font-semibold text-sm group-hover:text-blue-300 transition-colors">{tech.name}</span>
                </div>
                <p className="text-xs text-[#64748b] leading-relaxed">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Journey timeline */}
        <div>
          <h2 className="text-xl font-bold text-white mb-5">My Journey</h2>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-blue-500/50 via-violet-500/30 to-transparent" />

            <div className="space-y-6 pl-10">
              {journey.map((item, i) => (
                <div key={i} className="relative fade-in">
                  {/* Dot */}
                  <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 border-2 border-[#0a0d14] flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>

                  <div className="bg-[#131929] border border-[#1e2d45] rounded-xl p-4 hover:border-blue-500/20 transition-colors">
                    <p className="text-xs font-bold text-blue-400 mb-1">{item.year}</p>
                    <p className="text-[#94a3b8] text-sm leading-relaxed">{item.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 bg-gradient-to-br from-blue-500/10 to-violet-500/10 border border-blue-500/20 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-white mb-2">Interested in Collaborating?</h3>
          <p className="text-[#94a3b8] mb-5 text-sm">
            I'm always open to new opportunities, interesting ML problems, and meaningful conversations about data science.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="https://github.com/" target="_blank" rel="noopener noreferrer" className="btn-primary">
              View My GitHub
            </a>
            <a href="https://linkedin.com/" target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Connect on LinkedIn
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

