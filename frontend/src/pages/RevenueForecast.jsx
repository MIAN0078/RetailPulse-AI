import { useState } from "react";
import {
  CalendarDays,
  BrainCircuit,
  TrendingUp,
  UploadCloud,
} from "lucide-react";
import { predictRevenue } from "../services/api";

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);

  if (lines.length < 2) {
    throw new Error("CSV file is empty or has no data rows.");
  }

  const headers = lines[0].split(",").map((h) =>
    h.trim().replace(/^"|"$/g, "")
  );

  const dateIndex = headers.findIndex(
    (h) => h.toLowerCase() === "date"
  );

  const revenueIndex = headers.findIndex(
    (h) => h.toLowerCase() === "revenue"
  );

  if (dateIndex === -1 || revenueIndex === -1) {
    throw new Error(
      "CSV must contain Date and Revenue columns."
    );
  }

  return lines.slice(1).filter(Boolean).map((line) => {
    const values = line.split(",").map((v) =>
      v.trim().replace(/^"|"$/g, "")
    );

    const date = values[dateIndex];
    const revenue = Number(values[revenueIndex]);

    if (!date || !Number.isFinite(revenue)) {
      throw new Error("CSV contains an invalid date or revenue value.");
    }

    return {
      date,
      revenue,
    };
  });
}

function isConsecutiveDaily(history) {
  for (let i = 1; i < history.length; i++) {
    const previous = history[i - 1].date;
    const current = history[i].date;

    const previousDate = new Date(previous + "T12:00:00Z");
    const currentDate = new Date(current + "T12:00:00Z");

    const difference =
      (currentDate.getTime() - previousDate.getTime()) /
      (1000 * 60 * 60 * 24);

    if (difference !== 1) {
      return false;
    }
  }

  return true;
}

export default function RevenueForecast() {
  const [history, setHistory] = useState([]);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setResult(null);
    setHistory([]);
    setFileName("");

    try {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        throw new Error("Please upload a CSV file.");
      }

      const text = await file.text();
      const parsed = parseCSV(text);

      parsed.sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );

      if (parsed.length < 29) {
        throw new Error(
          "At least 29 daily records are required."
        );
      }

      if (!isConsecutiveDaily(parsed)) {
        throw new Error(
          "CSV must contain consecutive daily records without missing dates."
        );
      }

      setHistory(parsed);
      setFileName(file.name);
    } catch (err) {
      setError(err.message || "Unable to read CSV file.");
    }

    event.target.value = "";
  };

  const handleForecast = async () => {
    setError("");
    setResult(null);

    if (history.length < 29) {
      setError("Please upload at least 29 daily records.");
      return;
    }

    setLoading(true);

    try {
      const response = await predictRevenue(history);
      setResult(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Revenue forecast request failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const forecastIsSaturday =
    result &&
    new Date(`${result.forecast_date}T00:00:00`).getDay() === 6;

  const saturdayRecords = history.filter(
    (item) =>
      new Date(`${item.date}T00:00:00`).getDay() === 6
  );

  const saturdayZeroRecords = saturdayRecords.filter(
    (item) => Number(item.revenue) === 0
  );

  return (
    <div className="page-content">
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">REVENUE INTELLIGENCE</span>
          <h2>Revenue Forecasting</h2>
          <p>
            Predict next-day revenue using the trained
            machine learning model and historical sales data.
          </p>
        </div>
        <TrendingUp size={58} />
      </section>

      <section className="panel revenue-upload-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HISTORICAL DATA</span>
            <h2>Upload Revenue Dataset</h2>
          </div>
          <UploadCloud size={28} />
        </div>

        <label className="revenue-upload-area">
          <UploadCloud size={34} />
          <strong>Choose your daily revenue CSV file</strong>
          <span>
            CSV must contain Date and Revenue columns.
          </span>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
          />
        </label>

        {fileName && (
          <p className="revenue-file-name">
            Uploaded: <strong>{fileName}</strong>
          </p>
        )}

        {history.length > 0 && (
          <div className="revenue-data-summary">
            <div>
              <span>Daily Records</span>
              <strong>{history.length}</strong>
            </div>
            <div>
              <span>First Date</span>
              <strong>{history[0].date}</strong>
            </div>
            <div>
              <span>Last Date</span>
              <strong>{history[history.length - 1].date}</strong>
            </div>
          </div>
        )}

        <p className="revenue-hint">
          Minimum 29 consecutive daily records required.
        </p>

        {error && (
          <div className="revenue-error">{error}</div>
        )}

        <button
          className="primary-button"
          onClick={handleForecast}
          disabled={loading || history.length < 29}
        >
          {loading
            ? "Generating Forecast..."
            : "Generate Revenue Forecast"}
        </button>
      </section>

      {result && (
        <section className="panel revenue-result-panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MODEL PREDICTION</span>
              <h2>Next-Day Revenue Forecast</h2>
            </div>
            <TrendingUp size={28} />
          </div>

          <div className="revenue-prediction-value">
            {money(result.predicted_revenue)}
          </div>

          {forecastIsSaturday && (
            <div className="revenue-saturday-notice">
              <h3>Saturday Historical Revenue Insight</h3>

              <p>
                Historical data contains{" "}
                <strong>{saturdayRecords.length}</strong>{" "}
                Saturdays. Out of these,{" "}
                <strong>{saturdayZeroRecords.length}</strong>{" "}
                recorded zero eligible revenue.
              </p>

              <p>
                Average Saturday revenue in the uploaded
                dataset:{" "}
                <strong>
                  {money(
                    saturdayRecords.length
                      ? saturdayRecords.reduce(
                          (sum, item) =>
                            sum + Number(item.revenue),
                          0
                        ) / saturdayRecords.length
                      : 0
                  )}
                </strong>
              </p>

              <p>
                The model prediction reflects a historically
                low-activity Saturday pattern. This is an
                estimate, not a guarantee of actual sales.
              </p>
            </div>
          )}

          <div className="revenue-result-grid">
            <div>
              <CalendarDays size={20} />
              <span>Forecast Date</span>
              <strong>{result.forecast_date}</strong>
            </div>

            <div>
              <BrainCircuit size={20} />
              <span>ML Model</span>
              <strong>{result.model}</strong>
            </div>

            <div>
              <TrendingUp size={20} />
              <span>Forecast Method</span>
              <strong>{result.forecast_type}</strong>
            </div>
          </div>

          <p className="revenue-disclaimer">
            This is a model-generated estimate based on the
            supplied historical revenue data, not a guaranteed
            actual revenue.
          </p>
        </section>
      )}
    </div>
  );
}
