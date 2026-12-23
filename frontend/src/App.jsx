import { useEffect, useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [backendOnline, setBackendOnline] = useState(false);
  const [bins, setBins] = useState([]);
  const [priorityQueue, setPriorityQueue] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  // Add Bin form state
  const [showAddBin, setShowAddBin] = useState(false);
  const [newBin, setNewBin] = useState({ binId: '', name: '', location: '', zone: 'North', capacityCm: 100 });

  // Simulator state
  const [simBinId, setSimBinId] = useState('');
  const [simDistance, setSimDistance] = useState(20);
  const [simMessage, setSimMessage] = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [healthRes, binsRes, pqRes, alertsRes, analyticsRes, colRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/bins'),
        fetch('/api/priority-queue'),
        fetch('/api/alerts'),
        fetch('/api/analytics'),
        fetch('/api/collections'),
      ]);

      setBackendOnline(healthRes.ok);
      if (binsRes.ok) {
        const binsData = await binsRes.json();
        setBins(binsData);
        if (!simBinId && binsData.length > 0) setSimBinId(binsData[0].binId);
      }
      if (pqRes.ok) setPriorityQueue(await pqRes.json());
      if (alertsRes.ok) setAlerts(await alertsRes.json());
      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      if (colRes.ok) setCollections(await colRes.json());
    } catch {
      setBackendOnline(false);
    }
  }, [simBinId]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCollect = async (binId) => {
    await fetch('/api/collections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ binId, collectedBy: 'Dashboard Operator' }),
    });
    fetchAll();
  };

  const handleAddBin = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/bins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBin),
    });
    if (res.ok) {
      setNewBin({ binId: '', name: '', location: '', zone: 'North', capacityCm: 100 });
      setShowAddBin(false);
      fetchAll();
    }
  };

  const handleSimulate = async (e) => {
    e.preventDefault();
    setSimMessage('');
    const res = await fetch('/api/readings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        binId: simBinId,
        distanceCm: Number(simDistance),
        isSimulated: true,
      }),
    });
    if (res.ok) {
      setSimMessage(`Reading sent for ${simBinId} (${simDistance} cm)`);
      fetchAll();
    } else {
      setSimMessage('Failed to send reading');
    }
  };

  const filteredBins =
    statusFilter === 'All' ? bins : bins.filter((b) => b.status === statusFilter);

  const summary = analytics?.summary || {
    totalBins: bins.length,
    criticalBins: bins.filter((b) => b.status === 'Critical').length,
    attentionBins: bins.filter((b) => b.status === 'Attention').length,
    averageFillPercentage: 0,
    totalCollections: 0,
  };

  return (
    <div>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        backendOnline={backendOnline}
        alertCount={alerts.length}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <main className="container">
        {/* KPI Summary */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total Bins</div>
            <div className="kpi-value">{summary.totalBins}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Critical Bins</div>
            <div className="kpi-value critical">{summary.criticalBins}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Attention Needed</div>
            <div className="kpi-value attention">{summary.attentionBins}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Avg Fill Level</div>
            <div className="kpi-value normal">{summary.averageFillPercentage}%</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Collections Done</div>
            <div className="kpi-value">{summary.totalCollections}</div>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <section>
            <div className="section-header">
              <h2 className="section-title">Smart Bins Overview</h2>
              <div className="filter-group">
                {['All', 'Critical', 'Attention', 'Normal'].map((status) => (
                  <button
                    key={status}
                    className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
                <button className="btn-primary" onClick={() => setShowAddBin((p) => !p)}>
                  {showAddBin ? 'Close' : '+ Add Bin'}
                </button>
              </div>
            </div>

            {showAddBin && (
              <form className="sim-card" style={{ marginBottom: '1.25rem' }} onSubmit={handleAddBin}>
                <div className="form-group">
                  <label>Bin ID (e.g. BIN-004)</label>
                  <input required value={newBin.binId} onChange={(e) => setNewBin({ ...newBin, binId: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Bin Name</label>
                  <input required value={newBin.name} onChange={(e) => setNewBin({ ...newBin, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input required value={newBin.location} onChange={(e) => setNewBin({ ...newBin, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Zone</label>
                  <input value={newBin.zone} onChange={(e) => setNewBin({ ...newBin, zone: e.target.value })} />
                </div>
                <button type="submit" className="btn-primary">Register Bin</button>
              </form>
            )}

            <div className="bin-grid">
              {filteredBins.map((bin) => (
                <div key={bin.binId} className="bin-card">
                  <div className="bin-top">
                    <div>
                      <div className="bin-name">{bin.name}</div>
                      <div className="bin-meta">
                        {bin.binId} • {bin.location} ({bin.zone})
                      </div>
                    </div>
                    <span className={`badge ${bin.status}`}>{bin.status}</span>
                  </div>

                  <div className="progress-wrap">
                    <div
                      className={`progress-bar ${bin.status}`}
                      style={{ width: `${bin.fillPercentage}%` }}
                    />
                  </div>

                  <div className="bin-stats">
                    <span>Fill: <strong>{bin.fillPercentage}%</strong></span>
                    <span>Distance: {bin.currentDistanceCm} cm</span>
                    {bin.isSimulated && <span className="badge sim">Simulated</span>}
                  </div>

                  <button className="btn-primary" onClick={() => handleCollect(bin.binId)}>
                    Mark Collected
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Priority Queue Tab */}
        {activeTab === 'priority' && (
          <section>
            <div className="section-header">
              <h2 className="section-title">Explainable Collection Priority Queue</h2>
            </div>
            <div className="list-stack">
              {priorityQueue.map((item, idx) => (
                <div key={item.binId} className="list-card">
                  <div>
                    <div className="bin-name">
                      #{idx + 1} {item.name} ({item.binId})
                    </div>
                    <div className="bin-meta">{item.reason}</div>
                    <div className="bin-meta">Action: {item.recommendedAction}</div>
                  </div>
                  <div className="score-box">
                    <div className="score-num">{item.priorityScore}</div>
                    <div className="bin-meta">Priority</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <section>
            <div className="section-header">
              <h2 className="section-title">Action-Oriented Alerts</h2>
            </div>
            {alerts.length === 0 ? (
              <p className="bin-meta">All bins are operating normally. No active alerts.</p>
            ) : (
              <div className="list-stack">
                {alerts.map((alert) => (
                  <div key={alert.binId} className="list-card">
                    <div>
                      <div className="bin-name">
                        {alert.name} ({alert.binId}) — {alert.fillPercentage}% Full
                      </div>
                      <div className="bin-meta">
                        {alert.location} • {alert.recommendedAction}
                      </div>
                    </div>
                    <span className={`badge ${alert.status}`}>{alert.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <section>
            <div className="section-header">
              <h2 className="section-title">Collection & Service History</h2>
            </div>
            {collections.length === 0 ? (
              <p className="bin-meta">No collections recorded yet. Click "Mark Collected" on any bin.</p>
            ) : (
              <div className="list-stack">
                {collections.map((rec) => (
                  <div key={rec._id} className="list-card">
                    <div>
                      <div className="bin-name">{rec.binName || rec.binId} ({rec.binId})</div>
                      <div className="bin-meta">
                        {rec.location} • Collected by {rec.collectedBy} • Fill before: {rec.fillBeforeCollection}%
                      </div>
                    </div>
                    <span className="badge Normal">
                      {new Date(rec.collectedAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Simulate Sensor Tab */}
        {activeTab === 'simulate' && (
          <section>
            <div className="section-header">
              <h2 className="section-title">Ultrasonic Sensor Simulator</h2>
            </div>
            <form className="sim-card" onSubmit={handleSimulate}>
              <div className="form-group">
                <label>Select Bin</label>
                <select value={simBinId} onChange={(e) => setSimBinId(e.target.value)}>
                  {bins.map((b) => (
                    <option key={b.binId} value={b.binId}>
                      {b.binId} — {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Ultrasonic Distance (cm) — lower = fuller (0 to 100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={simDistance}
                  onChange={(e) => setSimDistance(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                Send Simulated Reading
              </button>
              {simMessage && <p className="bin-meta" style={{ marginTop: '0.75rem' }}>{simMessage}</p>}
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
