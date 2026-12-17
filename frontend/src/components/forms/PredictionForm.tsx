import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  MapPin,
  RotateCcw,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { getRegions } from "../../services/api";

import type { PredictionRequest } from "../../types/api";

interface PredictionFormProps {
  onPredict: (data: PredictionRequest) => Promise<void>;
  onReset: () => void;
  loading: boolean;
}

const initialValues = {
  temperature: "",
  humidity: "",
  wind_speed: "",
  rainfall: "",
  region: "",
};

const fields = [
  {
    name: "temperature",
    label: "Temperature",
    unit: "°C",
    icon: Thermometer,
  },
  {
    name: "humidity",
    label: "Relative Humidity",
    unit: "%",
    icon: Droplets,
    min: 0,
    max: 100,
  },
  {
    name: "wind_speed",
    label: "Wind Speed",
    unit: "km/h",
    icon: Wind,
    min: 0,
  },
  {
    name: "rainfall",
    label: "Rainfall",
    unit: "mm",
    icon: CloudRain,
    min: 0,
  },
] as const;

export default function PredictionForm({
  onPredict,
  onReset,
  loading,
}: PredictionFormProps) {

  const [values, setValues] = useState(initialValues);

  const [regions, setRegions] = useState<string[]>([]);

  const [regionsLoading, setRegionsLoading] =
    useState(true);

  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function loadRegions() {
      try {
        const data = await getRegions();

        if (active) {
          setRegions(data.regions);
        }
      } catch {
        if (active) {
          setError("Unable to load regions.");
        }
      } finally {
        if (active) {
          setRegionsLoading(false);
        }
      }
    }

    void loadRegions();

    return () => {
      active = false;
    };

  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();
    setError("");

    const payload: PredictionRequest = {
      temperature: Number(values.temperature),
      humidity: Number(values.humidity),
      wind_speed: Number(values.wind_speed),
      rainfall: Number(values.rainfall),
      region: values.region,
    };

    const numericValues = [
      payload.temperature,
      payload.humidity,
      payload.wind_speed,
      payload.rainfall,
    ];

    if (
      fields.some(
        (field) => values[field.name].trim() === ""
      ) ||
      numericValues.some(
        (value) => !Number.isFinite(value)
      ) ||
      payload.humidity < 0 ||
      payload.humidity > 100 ||
      payload.wind_speed < 0 ||
      payload.rainfall < 0 ||
      !regions.includes(payload.region)
    ) {
      setError("Please enter valid environmental parameters.");
      return;
    }

    await onPredict(payload);
  }

  function handleReset() {
    setValues(initialValues);
    setError("");
    onReset();
  }

  return (
    <section className="chart-card">

      <div className="chart-heading">
        <h2>Environmental Parameters</h2>
        <p>Enter environmental observations.</p>
      </div>

      <form
        className="prediction-form"
        onSubmit={handleSubmit}
      >

        {fields.map((field) => {

          const Icon = field.icon;

          return (
            <div className="form-group" key={field.name}>

              <label htmlFor={field.name}>
                <Icon size={17} />
                {field.label}
              </label>

              <div className="input-wrapper">

                <input
                  id={field.name}
                  type="number"
                  step="any"
                  min={"min" in field ? field.min : undefined}
                  max={"max" in field ? field.max : undefined}
                  value={values[field.name]}
                  placeholder="Enter value"
                  required
                  disabled={loading}
                  onChange={(event) =>
                    setValues((previous) => ({
                      ...previous,
                      [field.name]: event.target.value,
                    }))
                  }
                />

                <span className="input-unit">
                  {field.unit}
                </span>

              </div>

            </div>
          );
        })}

        <div className="form-group">

          <label htmlFor="region">
            <MapPin size={17} />
            Region
          </label>

          <select
            id="region"
            value={values.region}
            required
            disabled={loading || regionsLoading}
            onChange={(event) =>
              setValues((previous) => ({
                ...previous,
                region: event.target.value,
              }))
            }
          >

            <option value="">
              {regionsLoading
                ? "Loading regions..."
                : "Select region"}
            </option>

            {regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}

          </select>

        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="primary-button predict-button"
          disabled={
            loading ||
            regionsLoading ||
            regions.length === 0
          }
        >
          {loading ? (
            <>
              <LoaderCircle
                size={18}
                className="spinner"
              />
              Processing...
            </>
          ) : (
            <>
              Generate Prediction
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <button
          type="button"
          className="secondary-button"
          disabled={loading}
          onClick={handleReset}
        >
          <RotateCcw size={16} />
          Reset Parameters
        </button>

      </form>

    </section>
  );
}