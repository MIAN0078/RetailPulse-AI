import { useEffect, useState } from "react";
import {
  BarChart3,
  Users,
  Activity,
  BrainCircuit,
  RefreshCw,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { getAnalytics } from "../services/api";

function Metric({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <div className="metric-icon">
          <Icon size={19} />
        </div>
      </div>
      <h2>{value}</h2>
      <div className="metric-subtitle">{subtitle}</div>
    </div>
  );
}

function formatMoney(value) {
  return "$" + Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export default function ReportsAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    try {
      setLoading(true);
      setError("");

      const result = await getAnalytics();
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  if (loading && !data) {
    return <div className="panel reports-message">Loading analytics...</div>;
  }

  if (error && !data) {
    return (
      <div className="panel reports-error">
        <AlertCircle size={20} />
        <span>{error}</span>
        <button onClick={loadReports}>Retry</button>
      </div>
    );
  }

  if (!data) return null;

  const churnTotal = data.churn.total || 0;
  const segments = data.segments || [];
  const activity = data.activity || [];

  const maxSegment = Math.max(
    1,
    ...segments.map(item => item.count)
  );

  const maxActivity = Math.max(
    1,
    ...activity.map(item => item.count)
  );

  return (
    <section className="reports-page">

      <div className="reports-heading">
        <div>
          <span className="eyebrow">BUSINESS INTELLIGENCE</span>
          <h2>Reports & Analytics</h2>
          <p>Live insights generated from saved prediction records.</p>
        </div>

        <button
          className="primary-button reports-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh Reports"}
        </button>
      </div>

      {error && <div className="reports-warning">{error}</div>}

      <div className="reports-info">
        <Activity size={17} />
        Analytics based on {data.records_analyzed} saved records.
        Maximum analysis limit: {data.record_limit}.
      </div>

      <div className="reports-metrics">
        <Metric
          title="Total Predictions"
          value={data.total_predictions}
          subtitle="Saved prediction records"
          icon={BrainCircuit}
        />

        <Metric
          title="Churn Predictions"
          value={data.prediction_types.churn}
          subtitle={`${churnTotal} classified customers`}
          icon={Users}
        />

        <Metric
          title="Churn Rate"
          value={`${data.churn.churn_rate}%`}
          subtitle={`${data.churn.churned} churned predictions`}
          icon={Activity}
        />

        <Metric
          title="Revenue Forecasts"
          value={data.revenue.forecast_count}
          subtitle={formatMoney(data.revenue.total_predicted) + " combined predictions"}
          icon={TrendingUp}
        />
      </div>

      <div className="reports-grid">

        <div className="panel reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Prediction Distribution</h3>
              <p>Saved records by prediction type</p>
            </div>
            <BarChart3 size={20} />
          </div>

          {Object.entries(data.prediction_types).map(([name, count]) => {
            const percentage = data.total_predictions
              ? (count / data.total_predictions) * 100
              : 0;

            return (
              <div className="report-bar-item" key={name}>
                <div className="report-bar-label">
                  <strong>{name.charAt(0).toUpperCase() + name.slice(1)}</strong>
                  <span>{count} ({percentage.toFixed(1)}%)</span>
                </div>
                <div className="report-bar-track">
                  <div
                    className="report-bar-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="panel reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Churn Analysis</h3>
              <p>Classification results from saved predictions</p>
            </div>
            <Users size={20} />
          </div>

          <div className="report-stat-row">
            <span>Churned</span>
            <strong>{data.churn.churned}</strong>
          </div>

          <div className="report-stat-row">
            <span>Active</span>
            <strong>{data.churn.active}</strong>
          </div>

          <div className="report-stat-row">
            <span>Total classified</span>
            <strong>{data.churn.total}</strong>
          </div>

          <div className="report-highlight">
            <span>Observed churn prediction rate</span>
            <strong>{data.churn.churn_rate}%</strong>
          </div>
        </div>

        <div className="panel reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Customer Segments</h3>
              <p>Saved K-Means prediction distribution</p>
            </div>
            <Users size={20} />
          </div>

          {segments.length === 0 ? (
            <p className="reports-muted">No segmentation predictions saved yet.</p>
          ) : (
            segments.map(item => (
              <div className="report-bar-item" key={item.name}>
                <div className="report-bar-label">
                  <strong>{item.name}</strong>
                  <span>{item.count}</span>
                </div>
                <div className="report-bar-track">
                  <div
                    className="report-bar-fill segment-fill"
                    style={{
                      width: `${(item.count / maxSegment) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="panel reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h3>Revenue Forecast Summary</h3>
              <p>Saved model forecast results</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="report-revenue-value">
            {formatMoney(data.revenue.total_predicted)}
          </div>

          <div className="report-stat-row">
            <span>Number of forecasts</span>
            <strong>{data.revenue.forecast_count}</strong>
          </div>

          <div className="report-stat-row">
            <span>Average prediction</span>
            <strong>{formatMoney(data.revenue.average_prediction)}</strong>
          </div>

          <p className="reports-muted">
            Combined saved forecast outputs, not actual realized sales.
          </p>
        </div>

      </div>

      <div className="panel reports-panel">
        <div className="reports-panel-heading">
          <div>
            <h3>Recent Prediction Activity</h3>
            <p>Saved prediction records grouped by date</p>
          </div>
          <Activity size={20} />
        </div>

        {activity.length === 0 ? (
          <p className="reports-muted">No activity available.</p>
        ) : (
          <div className="activity-list">
            {activity.map(item => (
              <div className="activity-item" key={item.date}>
                <span>{item.date}</span>
                <div className="activity-track">
                  <div
                    className="activity-fill"
                    style={{
                      width: `${(item.count / maxActivity) * 100}%`
                    }}
                  />
                </div>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="reports-footnote">
        These reports describe saved model prediction records only.
        They do not represent the full historical retail dataset.
        Churn rate is based on saved Churned and Active classifications.
      </p>

    </section>
  );
}
