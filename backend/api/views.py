from rest_framework.decorators import api_view
from rest_framework.response import Response
from api.services.routing import geocode, get_route
from .services.hos_logic import HOSCalculator

@api_view(['POST'])
def generate_output(request):
    data = request.data
    current_location = data.get('current_location')
    pickup_location = data.get('pickup_location')
    dropoff_location = data.get('dropoff_location')
    cycle_hours = float(data.get('cycle_hours', 0))

    if not pickup_location or not dropoff_location:
        return Response({"error": "Pickup and Dropoff locations are required."}, status=400)

    # 1. Geocode
    curr_coords = None
    if current_location:
        curr_coords = geocode(current_location)
    pickup_coords = geocode(pickup_location)
    dropoff_coords = geocode(dropoff_location)

    if not pickup_coords or not dropoff_coords:
        return Response({"error": "Could not geocode locations."}, status=400)

    # 2. Build coordinates list
    coords = []
    if curr_coords and round(curr_coords['lat'], 4) != round(pickup_coords['lat'], 4):
        curr_coords['label'] = "Start"
        coords.append(curr_coords)
    pickup_coords['label'] = "Pickup"
    coords.append(pickup_coords)
    dropoff_coords['label'] = "Dropoff"
    coords.append(dropoff_coords)

    # 3. Get Route
    route_data = get_route(coords)
    if not route_data:
        return Response({"error": "Could not calculate route. Ensure endpoints are valid driving paths."}, status=500)

    # 4. Generate ELD Logs based on drive time AND extract geographic stops
    calc = HOSCalculator(cycle_hours)
    logs, stops = calc.generate_log_schedule(
        route_data['duration_hours'], 
        route_data['distance_miles'], 
        route_data['geometry'].get('coordinates', [])
    )

    return Response({
        "route_geometry": route_data['geometry'],
        "distance_miles": route_data['distance_miles'],
        "duration_hours": route_data['duration_hours'],
        "eld_logs": logs,
        "stop_locations": stops,
        "points": coords
    })

@api_view(['POST'])
def calculate_route(request):
    return generate_output(request._request)
