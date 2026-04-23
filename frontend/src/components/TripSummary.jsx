import React from 'react';

function TripSummary({ data }) {
  if (!data) return null;

  return (
    <div className="trip-summary">
      <div className="summary-card">
        <h3>Total Distance</h3>
        <div className="value">{data.distance_miles.toFixed(1)} <span className="unit">mi</span></div>
      </div>
      <div className="summary-card">
        <h3>Est. Drive Time</h3>
        <div className="value">{data.duration_hours.toFixed(1)} <span className="unit">hrs</span></div>
      </div>
      <div className="summary-card">
        <h3>Shift Days</h3>
        <div className="value">{data.eld_logs ? data.eld_logs.length : 0}</div>
      </div>
    </div>
  );
}

export default TripSummary;
