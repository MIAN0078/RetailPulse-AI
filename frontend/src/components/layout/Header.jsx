import { Bell, Search } from "lucide-react";

export default function Header({ activePage }) {
  return (
    <header className="top-header">
      <div>
        <h1>{activePage}</h1>
        <p>Monitor your retail business intelligence and performance.</p>
      </div>
      <div className="header-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search dashboard..." />
        </div>
        <button className="notification"><Bell size={19} /></button>
        <div className="header-avatar">RP</div>
      </div>
    </header>
  );
}
