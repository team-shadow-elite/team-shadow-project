import { useState } from 'react';

export default function Navbar({ activeTab, setActiveTab, backendOnline, alertCount, theme, toggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'priority', label: 'Priority Queue' },
    { id: 'alerts', label: `Alerts${alertCount > 0 ? ` (${alertCount})` : ''}` },
    { id: 'history', label: 'History' },
    { id: 'simulate', label: 'Simulate' },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand" onClick={() => handleSelect('dashboard')}>
          <div className="brand-icon">♻️</div>
          <div>
            <div className="brand-name">WasteWise</div>
            <div className="brand-sub">Smart Bin Monitoring</div>
          </div>
        </div>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => handleSelect(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-right">
          <button
            className="filter-btn"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <span className={`status-pill ${backendOnline ? 'online' : 'offline'}`}>
            <span className="dot" />
            {backendOnline ? 'Live' : 'Offline'}
          </span>
          <button
            className="hamburger"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
}
