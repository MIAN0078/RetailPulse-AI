import { useEffect, useState } from "react";
import { Users, UserX, Layers, BrainCircuit, Server } from "lucide-react";
import MetricCard from "../components/dashboard/MetricCard";
import RevenueChart from "../components/dashboard/RevenueChart";
import SegmentChart from "../components/dashboard/SegmentChart";
import { getHealth, getModels } from "../services/api";

export default function Dashboard() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [models, setModels] = useState(null);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    async function loadBackend() {
      try {
        const health = await getHealth();
        const modelData = await getModels();

        setApiStatus(health.status);
        setModels(modelData);
        setApiError("");
      } catch (error) {
        setApiStatus("Disconnected");
        setApiError(error.message);
      }
    }

    loadBackend();
  }, []);

  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">AI-POWERED RETAIL ANALYTICS</span>
          <h2>Welcome to RetailPulse AI</h2>
          <p>Turn retail transaction data into actionable business intelligence.</p>
        </div>
        <BrainCircuit size={66} />
      </section>

      <section className="panel backend-status">
        <div className="status-heading">
          <Server size={20}/>
          <div>
            <h3>Backend Connection</h3>
            <p>Live FastAPI health check</p>
          </div>
        </div>
        <span className={`status-pill ${apiStatus === "healthy" ? "online" : "offline"}`}>
          {apiStatus === "healthy" ? "Connected" : apiStatus}
        </span>
      </section>

      {apiError && <p className="api-error">API Error: {apiError}</p>}

      <section className="metrics-grid">
        <MetricCard title="Identified Customers" value="5,878" subtitle="Customer dataset" icon={Users}/>
        <MetricCard title="At-Risk Customers" value="3,325" subtitle="Historical churn test cohort" icon={UserX}/>
        <MetricCard title="Customer Segments" value="3" subtitle="K-Means clustering" icon={Layers}/>
        <MetricCard title="ML Models" value="3" subtitle="Connected prediction models" icon={BrainCircuit}/>
      </section>

      <section className="charts-grid">
        <RevenueChart/>
        <SegmentChart/>
      </section>

      <section className="panel info-panel">
        <h3>Live ML Model Registry</h3>
        {models ? (
          <div className="model-list">
            <div><span>Churn Prediction</span><strong>{models.churn}</strong><small>Backend model loaded</small></div>
            <div><span>Customer Segmentation</span><strong>{models.segmentation}</strong><small>Backend model loaded</small></div>
            <div><span>Revenue Forecasting</span><strong>{models.revenue}</strong><small>Backend model loaded</small></div>
          </div>
        ) : (
          <p className="data-note">Loading model information from backend...</p>
        )}
      </section>

      <p className="data-note">
        Customer metrics and charts currently show verified project summaries.
        Live backend health and model information are fetched from FastAPI.
      </p>
    </>
  );
}
