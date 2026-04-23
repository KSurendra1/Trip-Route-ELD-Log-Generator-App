import React from 'react';

function RouteItinerary({ logs }) {
  if (!logs || logs.length === 0) return null;

  return (
    <div className="itinerary-container">
      <h3 className="itinerary-title">Route Itinerary & Stops</h3>
      <div className="itinerary-timeline">
        {logs.map((day, dIdx) => (
          <div key={dIdx} className="itinerary-day">
            <h4 className="day-badge">Day {day.day}</h4>
            <div className="events-list">
              {day.events.map((ev, eIdx) => {
                if (ev.type === 'DRIVING') return null; // Only show stops, rests, pickup, dropoff to avoid clutter
                
                let icon = '🛑';
                if (ev.label.includes('Pickup')) icon = '📦';
                else if (ev.label.includes('Dropoff')) icon = '🏁';
                else if (ev.label.includes('Fuel')) icon = '⛽';
                else if (ev.label.includes('Rest')) icon = '☕';
                else if (ev.label.includes('Shift')) icon = '🛏️';
                else if (ev.label.includes('Cycle')) icon = '🔄';

                return (
                  <div key={eIdx} className="event-item">
                    <div className="event-icon">{icon}</div>
                    <div className="event-details">
                      <div className="event-title">{ev.label}</div>
                      <div className="event-duration">{ev.duration.toFixed(1)} hrs</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RouteItinerary;
