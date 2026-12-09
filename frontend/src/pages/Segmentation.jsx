import { useState } from "react";
import { PieChart, BrainCircuit, Loader2, RotateCcw, Users, Sparkles } from "lucide-react";
import { predictSegmentation } from "../services/api";

const initialValues = {
  Recency: "90",
  Frequency: "3",
  Monetary: "850",
};

export default function Segmentation() {
  const [values, setValues] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        Recency: Number(values.Recency),
        Frequency: Number(values.Frequency),
        Monetary: Number(values.Monetary),
      };

      const prediction = await predictSegmentation(payload);
      setResult(prediction);
    } catch (err) {
      setError(err.message || "Segmentation prediction failed.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setValues(initialValues);
    setResult(null);
    setError("");
  }

  const segmentDescriptions = {
    "Champions / High-Value Loyal":
      "These customers purchase frequently and contribute high monetary value. Focus on loyalty rewards, exclusive offers and retention.",
    "Regular / Developing":
      "These customers show developing purchase activity. Encourage repeat purchases through personalized offers and product recommendations.",
    "At-Risk / Inactive":
      "These customers have been inactive for a longer period. Consider win-back campaigns and targeted re-engagement offers.",
  };

  const description = result
    ? segmentDescriptions[result.segment] ||
      "Review this customer's transaction behavior and develop an appropriate engagement strategy."
    : "";

  return (
    <div className="segment-page">
      <section className="segment-intro">
        <div>
          <span className="eyebrow">UNSUPERVISED MACHINE LEARNING • RFM ANALYSIS</span>
          <h2>Customer Segmentation</h2>
          <p>Discover customer groups based on purchasing behavior using the trained KMeans clustering model.</p>
        </div>
        <div className="segment-intro-icon"><PieChart size={42}/></div>
      </section>

      <div className="segment-layout">
        <section className="panel segment-form-panel">
          <div className="churn-section-heading">
            <div className="churn-heading-icon"><Users size={20}/></div>
            <div>
              <h3>Customer RFM Information</h3>
              <p>Enter customer transaction metrics.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="segment-fields">
              <label className="churn-field">
                <span>Recency (days)</span>
                <input
                  type="number"
                  name="Recency"
                  min="0"
                  step="any"
                  required
                  value={values.Recency}
                  onChange={handleChange}
                />
                <small>Days since the last purchase.</small>
              </label>

              <label className="churn-field">
                <span>Frequency (orders)</span>
                <input
                  type="number"
                  name="Frequency"
                  min="0"
                  step="any"
                  required
                  value={values.Frequency}
                  onChange={handleChange}
                />
                <small>Total number of purchases.</small>
              </label>

              <label className="churn-field">
                <span>Monetary (spending)</span>
                <input
                  type="number"
                  name="Monetary"
                  min="0"
                  step="any"
                  required
                  value={values.Monetary}
                  onChange={handleChange}
                />
                <small>Total customer spending in dataset currency.</small>
              </label>
            </div>

            {error && <div className="churn-error">{error}</div>}

            <div className="churn-actions">
              <button className="churn-submit" type="submit" disabled={loading}>
                {loading ? <Loader2 size={18} className="churn-spinner"/> : <Sparkles size={18}/>}
                {loading ? "Analyzing Customer..." : "Identify Customer Segment"}
              </button>
              <button className="churn-reset" type="button" onClick={resetForm}>
                <RotateCcw size={17}/> Reset
              </button>
            </div>
          </form>
        </section>

        <section className="panel segment-result-panel">
          <div className="churn-section-heading">
            <div className="churn-heading-icon"><BrainCircuit size={20}/></div>
            <div>
              <h3>Segmentation Result</h3>
              <p>Live response from the KMeans model.</p>
            </div>
          </div>

          {!result ? (
            <div className="churn-empty">
              <div className="churn-empty-icon"><PieChart size={34}/></div>
              <h3>Awaiting Classification</h3>
              <p>Enter customer RFM information to identify their customer segment.</p>
            </div>
          ) : (
            <div className="segment-result">
              <div className="segment-result-icon"><Users size={32}/></div>
              <span className="segment-result-label">Identified Customer Segment</span>
              <h2>{result.segment}</h2>

              <div className="segment-cluster">
                <span>KMeans Cluster</span>
                <strong>{result.cluster}</strong>
              </div>

              <div className="churn-model-detail">
                <span>ML Model</span>
                <strong>{result.model}</strong>
              </div>

              <div className="churn-recommendation">
                <strong>Business Strategy</strong>
                <p>{description}</p>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="panel segment-info">
        <h3>Understanding RFM Analysis</h3>
        <div className="segment-rfm-grid">
          <div><strong>R — Recency</strong><p>How recently the customer purchased.</p></div>
          <div><strong>F — Frequency</strong><p>How often the customer purchases.</p></div>
          <div><strong>M — Monetary</strong><p>How much the customer spends.</p></div>
        </div>
      </section>

      <p className="churn-footnote">
        Segment labels represent the project's trained KMeans customer clusters. Business strategies are suggested interpretations, not model predictions.
      </p>
    </div>
  );
}
