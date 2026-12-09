import { useState } from "react";
import { Activity, BrainCircuit, Loader2, RotateCcw, UserCheck, UserX } from "lucide-react";
import { predictChurn } from "../services/api";

const initialValues = {
  Recency: "90",
  Frequency: "3",
  Monetary: "850",
  TotalQuantity: "50",
};

export default function ChurnPrediction() {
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
        TotalQuantity: Number(values.TotalQuantity),
      };

      const prediction = await predictChurn(payload);
      setResult(prediction);
    } catch (err) {
      setError(err.message || "Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setValues(initialValues);
    setResult(null);
    setError("");
  }

  const probability = result
    ? Math.min(100, Math.max(0, result.churn_probability * 100))
    : 0;

  return (
    <div className="churn-page">
      <section className="churn-intro">
        <div>
          <span className="eyebrow">MACHINE LEARNING • CUSTOMER RETENTION</span>
          <h2>Customer Churn Prediction</h2>
          <p>Analyze customer purchase behavior and estimate churn risk using the trained Gradient Boosting model.</p>
        </div>
        <div className="churn-intro-icon"><BrainCircuit size={42} /></div>
      </section>

      <div className="churn-layout">
        <section className="panel churn-form-panel">
          <div className="churn-section-heading">
            <div className="churn-heading-icon"><Activity size={20}/></div>
            <div>
              <h3>Customer Information</h3>
              <p>Enter the customer's transaction metrics.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="churn-fields">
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
                <small>Days since the customer's last purchase.</small>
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
                <small>Total number of customer purchases.</small>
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

              <label className="churn-field">
                <span>Total Quantity</span>
                <input
                  type="number"
                  name="TotalQuantity"
                  min="0"
                  step="any"
                  required
                  value={values.TotalQuantity}
                  onChange={handleChange}
                />
                <small>Total quantity of products purchased.</small>
              </label>
            </div>

            {error && <div className="churn-error">{error}</div>}

            <div className="churn-actions">
              <button className="churn-submit" type="submit" disabled={loading}>
                {loading ? <Loader2 size={18} className="churn-spinner"/> : <Activity size={18}/>}
                {loading ? "Analyzing Customer..." : "Predict Churn Risk"}
              </button>
              <button className="churn-reset" type="button" onClick={resetForm}>
                <RotateCcw size={17}/> Reset
              </button>
            </div>
          </form>
        </section>

        <section className="panel churn-result-panel">
          <div className="churn-section-heading">
            <div className="churn-heading-icon"><BrainCircuit size={20}/></div>
            <div>
              <h3>Prediction Result</h3>
              <p>Live response from the FastAPI model.</p>
            </div>
          </div>

          {!result ? (
            <div className="churn-empty">
              <div className="churn-empty-icon"><Activity size={34}/></div>
              <h3>Awaiting Prediction</h3>
              <p>Enter customer information and run the prediction to see the result here.</p>
            </div>
          ) : (
            <div className="churn-result">
              <div className={`churn-result-status ${result.prediction === 1 ? "risk" : "safe"}`}>
                {result.prediction === 1 ? <UserX size={30}/> : <UserCheck size={30}/>}
                <div>
                  <span>Predicted Customer Status</span>
                  <h2>{result.label}</h2>
                </div>
              </div>

              <div className="churn-probability">
                <div className="churn-probability-heading">
                  <span>Churn Probability</span>
                  <strong>{probability.toFixed(2)}%</strong>
                </div>
                <div className="churn-progress">
                  <div style={{ width: `${probability}%` }} />
                </div>
                <p>Classification threshold: {(result.threshold * 100).toFixed(0)}%</p>
              </div>

              <div className="churn-model-detail">
                <span>ML Model</span>
                <strong>{result.model}</strong>
              </div>

              <div className="churn-recommendation">
                <strong>Business Interpretation</strong>
                <p>
                  {result.prediction === 1
                    ? "This customer is classified as churned by the model. Consider reviewing the customer's purchase history and planning a retention campaign."
                    : "This customer is classified as active by the model. Continue monitoring engagement and purchase activity."}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      <p className="churn-footnote">
        This prediction uses historical transaction behavior. Churn represents the project's 90-day inactivity definition, not a confirmed customer cancellation.
      </p>
    </div>
  );
}
