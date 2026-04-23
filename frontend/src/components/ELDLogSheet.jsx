import React from 'react';

// Maps duty status to Y coordinate (0 is top, 3 is bottom)
const STATUS_ROWS = {
  'OFF_DUTY': 0,
  'SLEEPER': 1,
  'DRIVING': 2,
  'ON_DUTY': 3
};

const ROW_LABELS = ['Off-Duty', 'Sleeper', 'Driving', 'On-Duty'];

function ELDLogSheet({ logs }) {
  if (!logs || logs.length === 0) return null;

  return (
    <div className="eld-logs-container">
      <h2>ELD Daily Logs (Visualized)</h2>
      <p className="logs-subtitle">Standard FMCSA 24-Hour Graph-Grid Format</p>
      
      {logs.map((dayLog) => {
        let totalTime = dayLog.events.reduce((sum, ev) => sum + ev.duration, 0);
        // Normalize time to 24 hours strictly
        if (Math.abs(totalTime - 24) > 0.01) {
            totalTime = 24.0;
        }

        const width = 800; // SVG internal width space
        const height = 160; 
        const rowHeight = height / 4;

        // Build path instructions: "M x y L x y ..."
        let pathD = "";
        let currentX = 0;
        let lastY = null;
        let labels = [];

        dayLog.events.forEach((ev, idx) => {
          const w = (ev.duration / totalTime) * width;
          const statusMapVal = STATUS_ROWS[ev.type] !== undefined ? STATUS_ROWS[ev.type] : 0;
          const y = (statusMapVal * rowHeight) + (rowHeight / 2); // center of row
          
          if (idx === 0) {
            pathD += `M ${currentX} ${y} `;
          } else if (lastY !== y) {
            // Drop vertical line
            pathD += `L ${currentX} ${y} `;
          }

          // Draw horizontal line
          pathD += `L ${currentX + w} ${y} `;
          
          // Add label if significant
          if (ev.duration >= 0.5) {
             labels.push({ x: currentX + (w/2), y: y - 8, text: ev.label });
          }

          lastY = y;
          currentX += w;
        });

        return (
          <div key={dayLog.day} className="day-log-card">
            <div className="day-header">
               <span>Day {dayLog.day}</span>
               <span className="shift-time">Total 24 Hours</span>
            </div>
            <div className="log-grid-visual">
              
              <div className="log-labels">
                {ROW_LABELS.map((lbl, i) => (
                  <div key={i} className="row-label" style={{height: `${100/4}%`}}>{lbl}</div>
                ))}
              </div>

              <div className="svg-container">
                <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="eld-svg">
                  {/* Grid lines horizontal */}
                  {[0, 1, 2, 3].map(row => (
                      <line key={`h${row}`} x1="0" y1={row*rowHeight + rowHeight/2} x2={width} y2={row*rowHeight + rowHeight/2} className="grid-line" />
                  ))}
                  {/* Grid lines vertical (hours) */}
                  {[...Array(25)].map((_, i) => (
                      <line key={`v${i}`} x1={(i/24)*width} y1="0" x2={(i/24)*width} y2={height} className="grid-line" />
                  ))}
                  
                  {/* The actual log line */}
                  <path d={pathD} fill="none" stroke="#3b82f6" strokeWidth="4" strokeLinejoin="round" />

                  {/* Draw points/dots at transitions */}
                  {labels.map((lbl, i) => (
                      <circle key={`pt${i}`} cx={lbl.x} cy={lbl.y + 8} r="3" fill="#60a5fa" />
                  ))}
                </svg>
                {/* Overlay textual labels */}
                {labels.map((lbl, i) => (
                    <span key={i} className="svg-event-label" style={{ left: `${(lbl.x/width)*100}%`, top: `${(lbl.y/height)*100}%`}}>
                       {lbl.text}
                    </span>
                 ))}
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ELDLogSheet;
