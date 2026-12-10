import { useCallback, useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Server,
  BrainCircuit,
  RefreshCw,
  CheckCircle,
  XCircle,
  Info
} from "lucide-react";
import { getHealth, getModels } from "../services/api";

export default function Settings() {
  const [health, setHealth] = useState(null);
  const [models, setModels] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshStatus = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [healthData, modelData] = await Promise.all([
        getHealth(),
        getModels()
      ]);

      setHealth(healthData);
      setModels(modelData);
    } catch (err) {
      setHealth(null);
      setModels(null);
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const connected = health?.status === "healthy" && models !== null;

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">SYSTEM CONFIGURATION</span>
          <h2>Settings</h2>
          <p>Application information and backend connection status.</p>
        </div>

        <button
          className="settings-refresh"
          onClick={refreshStatus}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "settings-spin" : ""} />
          {loading ? "Checking..." : "Refresh Status"}
        </button>
      </div>

      <section className="settings-panel">
        <div className="settings-panel-title">
          <Server size={20} />
          <div>
            <h3>Backend Connection</h3>
            <p>Live API health monitoring</p>
          </div>
        </div>

        <div className="settings-status-row">
          <div>
            <strong>API Server</strong>
            <p>RetailPulse AI FastAPI backend</p>
          </div>

          <span className={`settings-status ${connected ? "online" : "offline"}`}>
            {loading ? "Checking..." : connected ? (
              <><CheckCircle size={15} /> Connected</>
            ) : (
              <><XCircle size={15} /> Disconnected</>
            )}
          </span>
        </div>

        {error && (
          <div className="settings-error">
            <XCircle size={17} />
            {error}
          </div>
        )}

        {health && (
          <div className="settings-detail-row">
            <span>Health status</span>
            <strong>{health.status}</strong>
          </div>
        )}
      </section>

      <section className="settings-panel">
        <div className="settings-panel-title">
          <BrainCircuit size={20} />
          <div>
            <h3>Machine Learning Models</h3>
            <p>Models currently registered by the backend</p>
          </div>
        </div>

        {models ? (
          <div className="settings-model-list">
            <div className="settings-model-row">
              <span>Churn Prediction</span>
              <strong>{models.churn}</strong>
            </div>
            <div className="settings-model-row">
              <span>Customer Segmentation</span>
              <strong>{models.segmentation}</strong>
            </div>
            <div className="settings-model-row">
              <span>Revenue Forecasting</span>
              <strong>{models.revenue}</strong>
            </div>
          </div>
        ) : (
          <p className="settings-muted">
            {loading ? "Loading model information..." : "Model information unavailable."}
          </p>
        )}
      </section>

      <section className="settings-panel">
        <div className="settings-panel-title">
          <Info size={20} />
          <div>
            <h3>Application Information</h3>
            <p>Project and deployment details</p>
          </div>
        </div>

        <div className="settings-model-list">
          <div className="settings-model-row">
            <span>Application</span>
            <strong>RetailPulse AI</strong>
          </div>
          <div className="settings-model-row">
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>
          <div className="settings-model-row">
            <span>Frontend Hosting</span>
            <strong>Vercel</strong>
          </div>
          <div className="settings-model-row">
            <span>Database</span>
            <strong>Neon PostgreSQL</strong>
          </div>
          <div className="settings-model-row">
            <span>Backend Framework</span>
            <strong>FastAPI</strong>
          </div>
        </div>
      </section>

      <p className="settings-footnote">
        Settings displays live system information. It does not modify
        database credentials, model files, or prediction records.
      </p>
    </div>
  );
}
