import {
  Trees,
  Brain,
  BarChart3,
  Layers,
  ArrowUpRight,
  GitBranch,
  Database,
  Activity,
} from "lucide-react";

const features = [
  {
    title: "Intelligent Predictions",
    description:
      "Analyze environmental observations using a trained machine learning pipeline.",
    icon: Brain,
  },
  {
    title: "Model Analytics",
    description:
      "Compare Random Forest and XGBoost evaluation metrics.",
    icon: BarChart3,
  },
  {
    title: "Explainable AI",
    description:
      "Explore feature importance and model behaviour.",
    icon: Layers,
  },
  {
    title: "Dataset Insights",
    description:
      "Understand historical observations and preprocessing.",
    icon: Database,
  },
  {
    title: "Backend Integration",
    description:
      "Access model results through a structured FastAPI service.",
    icon: Activity,
  },
  {
    title: "Open Source",
    description:
      "Explore the architecture and project implementation.",
    icon: GitBranch,
  },
];

export default function Landing() {

  return (
    <div className="landing-page">

      <header className="landing-nav">

        <a href="#home" className="landing-brand">

          <div className="brand-icon">
            <Trees size={24} />
          </div>

          <strong>Forest Fire.</strong>

        </a>

        <nav className="landing-links">
          <a href="#overview">Overview</a>
          <a href="#analytics">Analytics</a>
          <a href="#dataset">Dataset</a>
        </nav>

        <a className="primary-button" href="#overview">
          Dashboard
          <ArrowUpRight size={17} />
        </a>

      </header>

      <main>

        <section className="landing-hero">

          <span className="landing-eyebrow">
            MACHINE LEARNING · ENVIRONMENTAL INTELLIGENCE
          </span>

          <h1>
            Environmental insights,
            <br />
            <span>powered by intelligence.</span>
          </h1>

          <p>
            A machine learning research platform for forest
            fire prediction, environmental analytics and
            explainable AI.
          </p>

          <div className="landing-actions">

            <a className="primary-button" href="#overview">
              Explore Dashboard
              <ArrowUpRight size={18} />
            </a>

            <a
              className="secondary-button"
              href="https://github.com/Koundal-Ayush099/Forest-Fire-Prediction"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitBranch size={18} />
              View Project
            </a>

          </div>

        </section>

        {/* Subtle 3D analytics preview */}

        <section className="landing-preview">

          <div className="preview-decoration" />

          <div className="preview-window">

            <div className="preview-topbar">

              <div className="window-controls">
                <span />
                <span />
                <span />
              </div>

              <strong>Forest Fire Analytics</strong>

              <span className="preview-caption">
                Research Preview
              </span>

            </div>

            <div className="preview-content">

              <h2>Model Overview</h2>

              <div className="preview-stats">

                <div>
                  <p>Random Forest Accuracy</p>
                  <strong>84.00%</strong>
                </div>

                <div>
                  <p>XGBoost Accuracy</p>
                  <strong>82.00%</strong>
                </div>

                <div>
                  <p>Random Forest ROC-AUC</p>
                  <strong>0.9392</strong>
                </div>

              </div>

              <div className="preview-chart">

                <svg
                  viewBox="0 0 600 200"
                  role="img"
                  aria-label="Historical model accuracy and performance comparison"
                >

                  {[25, 65, 105, 145].map((y) => (
                    <line
                      key={y}
                      x1="25"
                      x2="575"
                      y1={y}
                      y2={y}
                      stroke="#e5e7eb"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {[
                    ["Accuracy", 84, 82],
                    ["Precision", 80.95, 80],
                    ["Recall", 80.95, 76.19],
                    ["F1 Score", 80.95, 78.05],
                    ["ROC-AUC", 93.92, 94.09],
                  ].map(([label, rf, xgb], index) => {

                    const a = Number(rf) * 1.5;
                    const b = Number(xgb) * 1.5;

                    return (
                      <g key={label}>

                        <rect
                          x={60 + index * 110}
                          y={165 - a}
                          width="30"
                          height={a}
                          rx="5"
                          fill="#32945a"
                        />

                        <rect
                          x={94 + index * 110}
                          y={165 - b}
                          width="30"
                          height={b}
                          rx="5"
                          fill="#a8dfb8"
                        />

                        <text
                          x={92 + index * 110}
                          y="185"
                          textAnchor="middle"
                          fontSize="11"
                          fill="#6b7280"
                        >
                          {label}
                        </text>

                      </g>
                    );
                  })}

                </svg>

              </div>

              <p className="disclaimer">
                Historical test-set performance preview.
              </p>

            </div>

          </div>

        </section>

        {/* Features */}

        <section className="landing-features">

          <div className="landing-section-heading">
            <h2>A complete research workspace</h2>
            <p>
              Powerful machine learning tools in one
              simple interface.
            </p>
          </div>

          <div className="landing-feature-grid">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  className="environment-card"
                  key={feature.title}
                >

                  <div className="stat-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>

                </article>
              );
            })}

          </div>

        </section>

        {/* Technology stack */}

        <section className="landing-technology">

          <h2>Built with modern technologies</h2>

          <div className="technology-list">

            {[
              "React",
              "TypeScript",
              "Vite",
              "Python",
              "FastAPI",
              "Scikit-learn",
              "XGBoost",
              "Recharts",
            ].map((technology) => (
              <span key={technology}>
                {technology}
              </span>
            ))}

          </div>

        </section>

        <section className="landing-cta">

          <Trees size={40} />

          <h2>Explore environmental intelligence.</h2>

          <p>
            Access predictions, model evaluations
            and environmental insights.
          </p>

          <a className="primary-button" href="#overview">
            Open Dashboard
            <ArrowUpRight size={18} />
          </a>

        </section>

      </main>

      <footer className="landing-footer">

        <strong>Forest-Fire-Prediction</strong>

        <p>
          Educational research prototype.
          Not an operational wildfire warning system.
        </p>

      </footer>

    </div>
  );
}