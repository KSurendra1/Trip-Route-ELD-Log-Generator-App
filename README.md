# 🚚 Trip Route & ELD Log Generator App

![Project Status](https://img.shields.io/badge/status-production_ready-brightgreen.svg)
![Frontend](https://img.shields.io/badge/frontend-React_Vite-blue.svg)
![Backend](https://img.shields.io/badge/backend-Django_REST-green.svg)

A complete, production-ready full-stack web application designed to compute driving routes, apply resting/fueling constraints, and generate FMCSA-compliant ELD (Electronic Logging Device) visual log sheets.

## 🌟 Key Features

### 🗺️ 1. Dynamic Map Visualization
- **Free Map APIs**: Securely integrated with **OpenStreetMap (Nominatim API)** for robust geocoding and **OSRM Driving API** for accurately calculating the complete geographic path polyline.
- **Visual Markers**: Clearly marks Start, Pickup, Dropoff locations alongside dynamically calculated Fuel Stops and Mandatory Rest Stops.
- **Interactive Tooltips**: Clickable map markers display precise time spent and distance covered for each calculated stop.

### 📄 2. ELD Daily Log Sheet Generator
- **Visual Graph Generation**: Frontend dynamically constructs an authentic standard 24-hour physical graph representation (using precise SVG generation).
- **Duty Status Grid**: Accurately maps the driver's state across `Off-Duty`, `Sleeper Berth`, `Driving`, and `On-Duty (Not Driving)` rows over 24-hour intervals.
- **Multi-day Pagination**: Long trips are automatically segmented into multiple daily log sheets with comprehensive visual clarity.

### 🧠 3. Advanced FMCSA Logistics Engine
- **8 Days / 70 Hours Limit**: The backend strictly tracks cumulative on-duty time against the 70-hour maximum threshold, automatically allocating a 34-hour off-duty cyclic restart when needed.
- **Mandatory 30-Minute Rest**: Enforces a 30-minute break after 8 consecutive hours of driving.
- **10-Hour Shift Reset**: Automatically ends a driving day after reaching the 11-hour driving or 14-hour on-duty limits.
- **Fueling Rules**: Intelligently allocates a 30-minute 'Off-Duty' fuel break iteratively evaluated exactly every 1,000 miles. 
- **Terminal Padding**: Includes 1-hour On-Duty allocations at the starting pickup and final dropoff points.

---

## 🏗️ Technology Stack

- **Frontend Environment**: React 18, Vite, React-Leaflet (Leaflet.js)
- **Frontend Styling**: Pure Vanilla CSS featuring a premium dark-mode aesthetic with flex glassmorphism (No Tailwind per requirements).
- **Backend Environment**: Python 3, Django, Django Rest Framework.
- **Database**: Local SQLite.
- **External Services**: Nominatim OpenStreetMap (Geocoding), OSRM (Routing).

---

## 🚀 Recommended Local Setup

This project uses an isolated backend API and a modern Vite frontend. It is recommended to use two separate terminal windows.

### Prerequisites
- **Node.js** (v18+ recommended)
- **Python** (v3.10+ recommended)

### 1. Launching the Django Backend Server
Navigate into the `backend/` directory from Terminal 1:

```bash
cd backend
# Create and activate a virtual environment
python -m venv venv

# Activate on Windows:
.\venv\Scripts\activate
# Activate on Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations (Optional as db.sqlite3 may be included)
python manage.py migrate

# Start the server
python manage.py runserver 0.0.0.0:8000
```
*The backend API is now running locally on `http://127.0.0.1:8000/`*

### 2. Opening the Vite Frontend App
Navigate into the `frontend/` directory from Terminal 2:

```bash
cd frontend
# Install node packages
npm install

# Start the Vite development server
npm run dev
```

*Note: If `npm run dev` yields an error due to batch file handling in Windows (e.g. issues with `&` in the path), simply execute `node node_modules/vite/bin/vite.js` directly.*

Open your browser visually to `http://localhost:5173/` to view and interact with the application!

---

## 🔌 API Documentation

### `POST /api/generate-output/`
Accepts the trip parameters and returns a comprehensive driving itinerary alongside standard route geometry.

**Request Payload:**
```json
{
  "current_location": "San Francisco, CA",
  "pickup_location": "Los Angeles, CA",
  "dropoff_location": "Seattle, WA",
  "cycle_hours": 12.5
}
```

**Response Format:**
```json
{
  "route_geometry": { ... },
  "distance_miles": 1250.4,
  "duration_hours": 20.8,
  "eld_logs": [
    {
      "day": 1,
      "events": [
        { "type": "ON_DUTY", "duration": 1.0, "label": "Pickup Process" },
        { "type": "DRIVING", "duration": 8.0, "label": "Driving" },
        { "type": "OFF_DUTY", "duration": 0.5, "label": "30-Min Rest Break" },
        ...
      ]
    }
  ],
  "stop_locations": [
    {
      "label": "Fuel Stop",
      "lat": 38.5,
      "lon": -121.2,
      "duration": 0.5,
      "distance_covered": 1000.0
    }
  ],
  "points": [ ... ]
}
```

---

## 🛡️ Edge Cases Handled Successfully
1. **Invalid/Unroutable Endpoints**: The backend will gracefully fall back to a direct spherical haversine calculation (with padding) if OSRM rejects the driving path (e.g., crossing oceans).
2. **Dynamic 24-Hour Normalization**: The visualization grid algorithm perfectly scales and splits activities reaching past midnight, guaranteeing no log exceeds the precise 24-hour visual limit.
3. **Carry-over Hours**: A driver starting a new trip with existing used cycle hours will properly trigger a 34-hour restart *earlier* in the drive than if they started fresh.
