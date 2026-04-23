import requests
import logging
import math

logger = logging.getLogger(__name__)

def geocode(address):
    if not address:
        return None
    url = f"https://nominatim.openstreetmap.org/search?q={address}&format=json&limit=1"
    headers = {"User-Agent": "TripRouteELDApp/1.0"}
    try:
        r = requests.get(url, headers=headers, timeout=10)
        r.raise_for_status()
        data = r.json()
        if data:
            return {
                "lat": float(data[0]["lat"]),
                "lon": float(data[0]["lon"]),
                "display_name": data[0]["display_name"]
            }
        return None
    except Exception as e:
        logger.error(f"Geocoding error for {address}: {e}")
        return None

def haversine(lat1, lon1, lat2, lon2):
    R = 3958.8 # miles
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def get_route(coordinates):
    # coordinates should be a list of dicts with 'lon' and 'lat'
    coords_str = ";".join([f"{c['lon']},{c['lat']}" for c in coordinates])
    url = f"http://router.project-osrm.org/route/v1/driving/{coords_str}?overview=simplified&geometries=geojson"
    try:
        r = requests.get(url, timeout=5)
        r.raise_for_status()
        data = r.json()
        if data["code"] == "Ok":
            route = data["routes"][0]
            miles = route["distance"] * 0.000621371
            hours = route["duration"] / 3600.0
            return {
                "distance_miles": miles,
                "duration_hours": hours,
                "geometry": route["geometry"]
            }
        raise Exception("OSRM API returned non-Ok code")
    except Exception as e:
        logger.error(f"Routing error (using fallback direct routing): {e}")
        # Fallback to direct calculation
        total_miles = 0.0
        coords_list = []
        for i in range(len(coordinates)):
            coords_list.append([coordinates[i]['lon'], coordinates[i]['lat']])
            if i > 0:
                total_miles += haversine(
                    coordinates[i-1]['lat'], coordinates[i-1]['lon'],
                    coordinates[i]['lat'], coordinates[i]['lon']
                )
        
        # Estimate duration at 60 mph average, plus 10% curved distance padding
        padded_miles = total_miles * 1.15
        hours = padded_miles / 60.0
        
        return {
            "distance_miles": padded_miles,
            "duration_hours": hours,
            "geometry": {
                "type": "LineString",
                "coordinates": coords_list
            }
        }
