import {
  Brain,
  Trees,
  Layers,
  Database,
  CloudRain,
  Thermometer,
  Droplets,
  Wind,
  MapPin,
  Info,
} from "lucide-react";

import StatCard from "../components/cards/StatCard";

import FeatureImportanceChart from
  "../components/charts/FeatureImportanceChart";

const environmentalFeatures = [
  {
    name: "Rainfall",
    unit: "mm",
    icon: CloudRain,
    description:
      "Recorded precipitation in the environmental dataset.",
  },
  {
    name: "Temperature",
    unit: "°C",
    icon: Thermometer,
    description:
      "Atmospheric temperature recorded during observations.",
  },
  {
    name: "Relative Humidity",
    unit: "%",
    icon: Droplets,
    description:
      "Atmospheric moisture relative to saturation.",
  },
  {
    name: "Wind Speed",
    unit: "km/h",
    icon: Wind,
    description:
      "Recorded wind conditions in the historical dataset.",
  },
  {
    name: "Region",
    unit: "Categorical",
    icon: MapPin,
    description:
      "Geographical category encoded using OneHotEncoder.",
  },
];

export default function Explainability() {
  return (
    <section className="overview">

      {/* Page heading */}

      <div className="dashboard-heading">

        <div className="page-heading">
          <h1>Explainable AI</h1>

          <p>
            Understand model behaviour and environmental
            feature importance.
          </p>
        </div>

        <div className="workspace-label">
          <Brain size={17} />
          Model Interpretability
        </div>

      </div>

      {/* Model statistics */}

      <div className="explainability-stats">

        <StatCard
          title="Input Variables"
          value="5"
          description="Original model inputs"
          icon={<Database size={21} />}
        />

        <StatCard
          title="Encoded Features"
          value="6"
          description="After preprocessing"
          icon={<Layers size={21} />}
        />

        <StatCard
          title="Selected Model"
          value="Random Forest"
          description="Scikit-learn classifier"
          icon={<Trees size={21} />}
        />

      </div>

      {/* Live feature importance */}

      <FeatureImportanceChart />

      {/* Environmental feature descriptions */}

      <div className="section-heading">
        <h2>Environmental Variables</h2>
      </div>

      <div className="environment-grid">

        {environmentalFeatures.map((feature) => {

          const Icon = feature.icon;

          return (
            <article
              className="environment-card"
              key={feature.name}
            >

              <div className="environment-card-header">

                <div className="stat-icon">
                  <Icon size={22} />
                </div>

                <span className="feature-unit">
                  {feature.unit}
                </span>

              </div>

              <h3>{feature.name}</h3>

              <p>{feature.description}</p>

            </article>
          );
        })}

      </div>

      {/* SHAP information */}

      <section className="chart-card">

        <div className="chart-heading">
          <h2>SHAP Explainability</h2>
          <p>SHapley Additive exPlanations</p>
        </div>

        <div className="shap-information">

          <div className="shap-icon">
            <Brain size={36} />
          </div>

          <div>

            <h3>Understanding Individual Predictions</h3>

            <p>
              SHAP estimates how individual features
              contribute to a model output relative
              to a baseline prediction.
            </p>

            <span className="shap-status">
              Interactive SHAP Integration Available
            </span>

          </div>

        </div>

        <p className="disclaimer">
          Individual SHAP explanations are available
          on the Prediction page. The global feature
          importance chart above uses Random Forest
          impurity-based importance, not SHAP values.
        </p>

        <a
          className="primary-button"
          href="#prediction"
        >
          Explore Individual Explanations
        </a>

      </section>

      {/* Interpretation limitations */}

      <div className="interpretation-note">

        <Info size={22} />

        <div>

          <h3>Interpretation Limitations</h3>

          <p>
            Feature importance describes the behaviour
            of the trained model. It does not establish
            causation or guarantee performance on
            new environmental observations.
          </p>

        </div>

      </div>

      <p className="disclaimer">
        Educational research prototype.
        Not an operational wildfire warning system.
      </p>

    </section>
  );
}