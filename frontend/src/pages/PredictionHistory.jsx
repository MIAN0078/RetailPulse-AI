import { useEffect, useState } from "react";
import { getHistory } from "../services/api";
import { History, RefreshCw, AlertCircle } from "lucide-react";

export default function PredictionHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");

      const data = await getHistory();
      setRecords(data.records || []);
    } catch (err) {
      setError(err.message || "Unable to load prediction history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function formatDate(value) {
    return new Date(value).toLocaleString();
  }

  function formatType(value) {
    const names = {
      churn: "Churn Prediction",
      segmentation: "Customer Segmentation",
      revenue: "Revenue Forecast"
    };

    return names[value] || value;
  }

  function formatResult(result) {
    if (!result) return "No result available";

    if (result.label) {
      return `${result.label} — ${(Number(result.churn_probability) * 100).toFixed(2)}% churn probability`;
    }

    if (result.segment) {
      return `${result.segment} — Cluster ${result.cluster}`;
    }

    if (result.predicted_revenue !== undefined) {
      return `$${Number(result.predicted_revenue).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })} — ${result.forecast_date || ""}`;
    }

    return JSON.stringify(result);
  }

  return (
    <section className="history-page">
      <div className="history-heading">
        <div>
          <span className="eyebrow">PREDICTION RECORDS</span>
          <h2>Prediction History</h2>
          <p>Review previously generated AI predictions.</p>
        </div>

        <button
          className="primary-button history-refresh"
          onClick={loadHistory}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="history-summary panel">
        <div className="history-summary-icon">
          <History size={24} />
        </div>
        <div>
          <span>Total Saved Predictions</span>
          <h2>{records.length}</h2>
        </div>
      </div>

      {loading && (
        <div className="panel history-message">
          Loading prediction history...
        </div>
      )}

      {error && (
        <div className="panel history-error">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="panel history-empty">
          <History size={36} />
          <h3>No Predictions Yet</h3>
          <p>
            Your successful churn, segmentation and revenue predictions
            will automatically appear here.
          </p>
        </div>
      )}

      {!loading && !error && records.length > 0 && (
        <div className="history-records">
          {records.map((record) => (
            <article className="panel history-record" key={record.id}>
              <div className="history-record-top">
                <div>
                  <span className="history-type">
                    {formatType(record.prediction_type)}
                  </span>
                  <small>Record #{record.id}</small>
                </div>

                <time>{formatDate(record.created_at)}</time>
              </div>

              <div className="history-result">
                <span>Prediction Result</span>
                <strong>{formatResult(record.result)}</strong>
              </div>

              <details className="history-details">
                <summary>View input and complete result</summary>

                <div className="history-json-grid">
                  <div>
                    <h4>Input Data</h4>
                    <pre>{JSON.stringify(record.input_data, null, 2)}</pre>
                  </div>

                  <div>
                    <h4>Prediction Details</h4>
                    <pre>{JSON.stringify(record.result, null, 2)}</pre>
                  </div>
                </div>
              </details>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
