import { useEffect, useState } from "react";
import {
  Database,
  Layers,
  MapPin,
  GitBranch,
  Filter,
  Brain,
} from "lucide-react";

import StatCard from "../components/cards/StatCard";
import { getRegions } from "../services/api";

const features = [
  ["Temperature", "Numerical", "°C"],
  ["Relative Humidity", "Numerical", "%"],
  ["Wind Speed", "Numerical", "km/h"],
  ["Rainfall", "Numerical", "mm"],
  ["Region", "Categorical", "—"],
];

const stages = [
  {
    title: "Data Collection",
    description: "Historical environmental observations.",
    icon: Database,
  },
  {
    title: "Data Cleaning",
    description: "Correct invalid and inconsistent records.",
    icon: Filter,
  },
  {
    title: "Feature Encoding",
    description: "One-hot encoding of regional categories.",
    icon: Layers,
  },
  {
    title: "Model Training",
    description: "Train Random Forest and XGBoost pipelines.",
    icon: Brain,
  },
];

export default function Dataset() {
  const [regions, setRegions] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getRegions()
      .then((data) => {
        if (active) setRegions(data.regions);
      })
      .catch(() => {
        if (active) setError("Unable to load regions.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="overview">

      <div className="dashboard-heading">
        <div className="page-heading">
          <h1>Dataset Information</h1>
          <p>
            Explore environmental data and preprocessing.
          </p>
        </div>

        <div className="workspace-label">
          <Database size={17} />
          Historical Dataset
        </div>
      </div>

      <div className="stats-grid">

        <StatCard
          title="Observations"
          value="243"
          description="Dataset records"
          icon={<Database size={21} />}
        />

        <StatCard
          title="Input Features"
          value="5"
          description="Environmental variables"
          icon={<Layers size={21} />}
        />

        <StatCard
          title="Supported Regions"
          value={regions.length ? String(regions.length) : "—"}
          description="Model-supported categories"
          icon={<MapPin size={21} />}
        />

        <StatCard
          title="Classification"
          value="Binary"
          description="Fire / No Fire"
          icon={<GitBranch size={21} />}
        />

      </div>

      <section className="chart-card">

        <div className="chart-heading">
          <h2>Algerian Forest Fires Dataset</h2>
          <p>
            Historical environmental and forest fire observations.
          </p>
        </div>

        {error && (
          <p className="form-error">{error}</p>
        )}

        {!regions.length && !error && (
          <p className="disclaimer">Loading regions...</p>
        )}

        <div className="region-grid">
          {regions.map((region) => (
            <article className="region-card" key={region}>
              <MapPin size={24} />
              <h3>{region}</h3>
              <p>Algeria · Supported Region</p>
            </article>
          ))}
        </div>

      </section>

      <section className="chart-card">

        <div className="chart-heading">
          <h2>Feature Dictionary</h2>
          <p>Input variables used by the trained model.</p>
        </div>

        <div className="table-wrapper">

          <table className="metrics-table">

            <thead>
              <tr>
                <th>Feature</th>
                <th>Data Type</th>
                <th>Unit</th>
              </tr>
            </thead>

            <tbody>
              {features.map(([name, type, unit]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{type}</td>
                  <td>{unit}</td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </section>

      <section className="chart-card">

        <div className="chart-heading">
          <h2>Data Preprocessing Pipeline</h2>
          <p>From historical observations to trained models.</p>
        </div>

        <div className="pipeline-grid">

          {stages.map((stage, index) => {
            const Icon = stage.icon;

            return (
              <article className="pipeline-card" key={stage.title}>

                <span className="pipeline-number">
                  0{index + 1}
                </span>

                <Icon size={26} />

                <h3>{stage.title}</h3>
                <p>{stage.description}</p>

              </article>
            );
          })}

        </div>

      </section>

      <section className="chart-card">
        <div className="chart-heading">
          <h2>Dataset Limitations</h2>
        </div>

        <p className="information-text">
          The dataset contains a limited number of historical
          observations from two regions. Model performance
          may not generalize to other geographical areas
          or contemporary environmental conditions.
        </p>
      </section>

      <p className="disclaimer">
        Educational research prototype.
        Not an operational wildfire warning system.
      </p>

    </section>
  );
}