import { TrendingUp } from "lucide-react";

export default function MetricCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <div className="metric-icon"><Icon size={20} /></div>
      </div>
      <h2>{value}</h2>
      <div className="metric-subtitle">
        <TrendingUp size={14} />
        <span>{subtitle}</span>
      </div>
    </div>
  );
}
