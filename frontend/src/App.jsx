import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import ChurnPrediction from "./pages/ChurnPrediction";
import Segmentation from "./pages/Segmentation";
import RevenueForecast from "./pages/RevenueForecast";
import PredictionHistory from "./pages/PredictionHistory";
import ReportsAnalytics from "./pages/ReportsAnalytics";
import Customers from "./pages/Customers";
import Settings from "./pages/Settings";
import "./style.css";

export default function App() {
  const [activePage, setActivePage] = useState("Overview");

  function renderPage() {
    if (activePage === "Overview") return <Dashboard />;
    if (activePage === "Customers") return <Customers />;
    if (activePage === "Churn Prediction") return <ChurnPrediction />;
    if (activePage === "Segmentation") return <Segmentation />;
    if (activePage === "Revenue Forecast") return <RevenueForecast />;
    if (activePage === "Prediction History") return <PredictionHistory />;
    if (activePage === "Reports & Analytics") return <ReportsAnalytics />;
    if (activePage === "Settings") return <Settings />;

    return (
      <div className="panel placeholder">
        <h2>{activePage}</h2>
        <p>This module will be connected to the RetailPulse AI backend.</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="main-content">
        <Header activePage={activePage} />
        <div className="page-content">{renderPage()}</div>
      </main>
    </div>
  );
}
