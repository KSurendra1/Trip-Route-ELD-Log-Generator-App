import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix typical Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const locationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41]
});

const stopIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41]
});

const fuelIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41]
});

function ChangeView({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);
  return null;
}

function MapVisualizer({ routeData, points, stops }) {
  const defaultCenter = [39.8283, -98.5795]; // Center of USA
  const defaultZoom = 4;

  let decodedPath = [];
  let bounds = null;

  if (routeData && routeData.route_geometry) {
    // decode geojson
    const coords = routeData.route_geometry.coordinates;
    decodedPath = coords.map(c => [c[1], c[0]]); // Leaflet uses [lat, lng]
    if (decodedPath.length > 0) {
      bounds = L.latLngBounds(decodedPath);
    }
  }

  const getMarkerIcon = (label) => {
    if (!label) return stopIcon;
    if (label.includes("Fuel")) return fuelIcon;
    return stopIcon;
  };

  return (
    <div className="map-container-wrapper">
      <MapContainer center={defaultCenter} zoom={defaultZoom} style={{ height: '100%', width: '100%', borderRadius: '12px' }}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        {bounds && <ChangeView bounds={bounds} />}
        {decodedPath.length > 0 && <Polyline positions={decodedPath} color="#2563eb" weight={5} opacity={0.8} />}
        
        {/* Plot Start / Pickup / Dropoff */}
        {points && points.map((pt, idx) => (
          <Marker key={`pt-${idx}`} position={[pt.lat, pt.lon]} icon={locationIcon}>
            <Popup>
              <strong>{pt.label || 'Location'}</strong><br/>
              {pt.display_name}
            </Popup>
          </Marker>
        ))}

        {/* Plot Fuel Stops and Rests */}
        {stops && stops.map((stop, idx) => (
          <Marker key={`stop-${idx}`} position={[stop.lat, stop.lon]} icon={getMarkerIcon(stop.label)}>
            <Popup>
               <div className="tooltip-popup">
                 <strong>{stop.label}</strong><br/>
                 <span>Time spent: {stop.duration.toFixed(1)} hrs</span><br/>
                 <span>Distance covered: {stop.distance_covered.toFixed(0)} mi</span>
               </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default MapVisualizer;
