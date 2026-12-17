import { useEffect, useState } from "react";

import { getFeatureImportance } from "../../services/api";

interface Feature {
  name: string;
  importance: number;
}

export default function FeatureImportanceChart() {

  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function loadFeatures() {
      try {

        const data = await getFeatureImportance();

        const formatted = data.features.map((item) => ({
          name: String(item.Feature ?? item.feature ?? ""),
          importance: Number(
            item.Importance ?? item.importance
          ),
        }));

        if (
          !formatted.length ||
          formatted.some(
            (item) =>
              !item.name ||
              !Number.isFinite(item.importance) ||
              item.importance < 0 ||
              item.importance > 1
          )
        ) {
          throw new Error("Invalid feature importance data");
        }

        formatted.sort(
          (a, b) => b.importance - a.importance
        );

        if (active) {
          setFeatures(formatted);
        }

      } catch {

        if (active) {
          setError("Unable to load feature importance.");
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    void loadFeatures();

    return () => {
      active = false;
    };

  }, []);

  return (
    <section className="chart-card">

      <div className="chart-heading">
        <h2>Feature Importance</h2>
        <p>Random Forest · Impurity-based importance</p>
      </div>

      {loading && <p>Loading features...</p>}

      {error && <p role="alert">{error}</p>}

      <div className="feature-list">

        {features.map((feature, index) => (

          <div
            className="feature-row"
            key={`${feature.name}-${index}`}
          >

            <div className="feature-label">
              <span>{feature.name}</span>

              <strong>
                {(feature.importance * 100).toFixed(2)}%
              </strong>
            </div>

            <div className="feature-track">

              <div
                className="feature-fill"
                style={{
                  width: `${feature.importance * 100}%`,
                }}
              />

            </div>

          </div>

        ))}

      </div>

      <p className="disclaimer">
        Importance indicates the contribution of features
        to the trained model's split decisions. It does not
        establish causation.
      </p>

    </section>
  );
}