import {
  LayoutDashboard, Users, Activity, PieChart,
  TrendingUp, History, FileBarChart, Settings,
  BrainCircuit
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Customers", icon: Users },
  { label: "Churn Prediction", icon: Activity },
  { label: "Segmentation", icon: PieChart },
  { label: "Revenue Forecast", icon: TrendingUp },
  { label: "Prediction History", icon: History },
  { label: "Reports & Analytics", icon: FileBarChart },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><BrainCircuit size={25} /></div>
        <div>
          <h2>RetailPulse</h2>
          <span>AI INTELLIGENCE</span>
        </div>
      </div>

      <div className="nav-heading">MAIN MENU</div>

      <nav>
        {navigation.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={`nav-item ${activePage === label ? "active" : ""}`}
            onClick={() => setActivePage(label)}
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>
        <div className="profile">
          <div className="avatar">RP</div>
          <div><strong>Admin User</strong><small>Administrator</small></div>
        </div>
      </div>
    </aside>
  );
}
