import React, { useState } from 'react';
import InputForm from './components/InputForm';
import MapVisualizer from './components/MapVisualizer';
import ELDLogSheet from './components/ELDLogSheet';
import TripSummary from './components/TripSummary';
import RouteItinerary from './components/RouteItinerary';
import './index.css';

function App() {
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (formData) => {
    setLoading(true);
    setError('');
    try {
      const resp = await fetch('http://127.0.0.1:8000/api/generate-output/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Server error');
      }
      setRouteData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo-section">
          <h1>Route & ELD Pro</h1>
          <span className="badge">FMCSA Compliant Engine</span>
        </div>
      </header>
      
      <main className="main-content">
        <div className="sidebar">
          <InputForm onSubmit={handleGenerate} loading={loading} />
          {error && <div className="error-alert">{error}</div>}
          {routeData && (
            <>
              <TripSummary data={routeData} />
              <RouteItinerary logs={routeData.eld_logs} />
            </>
          )}
        </div>
        
        <div className="content-area">
          <div className="map-section">
             <MapVisualizer routeData={routeData} points={routeData?.points} stops={routeData?.stop_locations} />
          </div>
          <div className="logs-section">
             <ELDLogSheet logs={routeData?.eld_logs} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
