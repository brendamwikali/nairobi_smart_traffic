"""
Geocoding service to convert place names to coordinates
Uses Nominatim (OpenStreetMap) for free geocoding
"""
from geopy.geocoders import Nominatim
from geopy.distance import geodesic
from geopy.exc import GeocoderTimedOut, GeocoderServiceError
import time

# Initialize geocoder
geolocator = Nominatim(user_agent="nairobi_traffic_system_v1", timeout=10)

# Cache for geocoding results to avoid repeated API calls
geocoding_cache = {}

def get_coordinates(place_name, city="Nairobi", country="Kenya"):
    """
    Convert place name to coordinates (latitude, longitude)
    
    Args:
        place_name: Name of the place (e.g., "Westlands", "Karen")
        city: City name (default: "Nairobi")
        country: Country name (default: "Kenya")
    
    Returns:
        tuple: (latitude, longitude) or None if not found
    """
    # Check cache first
    cache_key = f"{place_name}_{city}_{country}".lower()
    if cache_key in geocoding_cache:
        return geocoding_cache[cache_key]
    
    try:
        # Build search query
        query = f"{place_name}, {city}, {country}"
        
        # Geocode with retry logic
        max_retries = 3
        for attempt in range(max_retries):
            try:
                location = geolocator.geocode(query)
                
                if location:
                    coords = (location.latitude, location.longitude)
                    # Cache the result
                    geocoding_cache[cache_key] = coords
                    return coords
                else:
                    # Try without city if first attempt fails
                    if attempt == 0:
                        query = f"{place_name}, {country}"
                        continue
                    return None
                    
            except GeocoderTimedOut:
                if attempt < max_retries - 1:
                    time.sleep(1)  # Wait before retry
                    continue
                return None
                
    except GeocoderServiceError as e:
        print(f"Geocoding error for '{place_name}': {e}")
        return None
    except Exception as e:
        print(f"Unexpected error geocoding '{place_name}': {e}")
        return None

def calculate_distance(pickup_coords, dropoff_coords):
    """
    Calculate distance between two coordinates in kilometers
    
    Args:
        pickup_coords: tuple (lat, lng)
        dropoff_coords: tuple (lat, lng)
    
    Returns:
        float: Distance in kilometers
    """
    try:
        return geodesic(pickup_coords, dropoff_coords).kilometers
    except Exception as e:
        print(f"Error calculating distance: {e}")
        return 10.0  # Default fallback

def geocode_with_fallback(place_name, fallback_coords=None):
    """
    Geocode with fallback to default coordinates if geocoding fails
    
    Args:
        place_name: Name of the place
        fallback_coords: Default coordinates if geocoding fails (lat, lng)
    
    Returns:
        tuple: (latitude, longitude)
    """
    coords = get_coordinates(place_name)
    
    if coords:
        return coords
    
    # Use fallback or Nairobi CBD as default
    if fallback_coords:
        return fallback_coords
    else:
        return (-1.2864, 36.8172)  # Nairobi CBD

# Predefined coordinates for common Nairobi locations (for faster lookup)
COMMON_LOCATIONS = {
    'cbd': (-1.2864, 36.8172),
    'westlands': (-1.2676, 36.8070),
    'kilimani': (-1.2921, 36.7820),
    'parklands': (-1.2630, 36.8270),
    'upper hill': (-1.2921, 36.8219),
    'karen': (-1.3197, 36.7070),
    'lavington': (-1.2833, 36.7667),
    'kasarani': (-1.2197, 36.8970),
    'roysambu': (-1.2364, 36.8697),
    'ruaka': (-1.1833, 36.8333),
    'kikuyu': (-1.2500, 36.6667),
    'donholm': (-1.2833, 36.8833),
    'umoja': (-1.2667, 36.8833),
    'pipeline': (-1.3167, 36.8500),
    'south c': (-1.3167, 36.8333),
    'mwiki': (-1.2000, 36.9000),
    'githurai': (-1.1667, 36.9000),
    'jkia': (-1.3192, 36.9278),
    'langata': (-1.3520, 36.7650),
    'rongai': (-1.3900, 36.7100),
    'ngong': (-1.3520, 36.6520),
    'embakasi': (-1.3167, 36.8833),
    'eastleigh': (-1.2833, 36.8500),
    'ngara': (-1.2667, 36.8333),
    'pangani': (-1.2667, 36.8500),
    'hurlingham': (-1.2950, 36.7750),
    'kileleshwa': (-1.2900, 36.7850),
    'spring valley': (-1.2600, 36.7900),
    'loresho': (-1.2650, 36.7850),
    'ridgeways': (-1.2300, 36.8600),
    'gigiri': (-1.2400, 36.8100),
    'rosslyn': (-1.2450, 36.8050),
    'kitisuru': (-1.2350, 36.8000),
    'kahawa': (-1.1833, 36.9167),
    'zimmerman': (-1.2000, 36.8833),
    'thome': (-1.2167, 36.8667),
    'syokimau': (-1.3333, 36.9167),
    'mlolongo': (-1.3500, 36.9333),
    'athi river': (-1.4500, 36.9833),
    'kitengela': (-1.4667, 36.9500),
    'ruiru': (-1.1500, 36.9667),
    'juja': (-1.1000, 37.0000),
    'thika': (-1.0333, 37.0833),
    'kiambu': (-1.1667, 36.8333),
    'limuru': (-1.1167, 36.6500),
    'banana': (-1.2000, 36.6833),
    'south b': (-1.3083, 36.8333),
    'buruburu': (-1.2833, 36.8833),
    'komarock': (-1.2833, 36.9000),
    'kayole': (-1.2667, 36.9000),
    'njiru': (-1.2667, 36.9167),
    'makadara': (-1.2833, 36.8500),
    'kariobangi': (-1.2500, 36.8833),
    'mathare': (-1.2583, 36.8583),
    'huruma': (-1.2500, 36.8667),
    'dandora': (-1.2500, 36.9000),
    'imara daima': (-1.3167, 36.8833),
    'nyayo estate': (-1.3167, 36.8250),
    'madaraka': (-1.3083, 36.8167),
    'nairobi west': (-1.3083, 36.8083),
    'adams arcade': (-1.3083, 36.7917),
    'runda': (-1.2333, 36.8167),
    'muthaiga': (-1.2500, 36.8333)
}

def get_coordinates_fast(place_name):
    """
    Fast coordinate lookup using predefined locations first, then geocoding
    
    Args:
        place_name: Name of the place
    
    Returns:
        tuple: (latitude, longitude)
    """
    # Check predefined locations first (case-insensitive)
    place_lower = place_name.lower().strip()
    
    if place_lower in COMMON_LOCATIONS:
        return COMMON_LOCATIONS[place_lower]
    
    # Fall back to geocoding
    return get_coordinates(place_name) or (-1.2864, 36.8172)

if __name__ == "__main__":
    # Test the geocoding service
    print("Testing Geocoding Service")
    print("=" * 50)
    
    test_places = [
        "Westlands",
        "Karen",
        "JKIA",
        "Kasarani",
        "Galleria Mall",
        "Sarit Centre",
        "Unknown Place XYZ"
    ]
    
    for place in test_places:
        coords = get_coordinates_fast(place)
        print(f"{place:20s} → {coords}")
    
    # Test distance calculation
    print("\n" + "=" * 50)
    print("Testing Distance Calculation")
    print("=" * 50)
    
    westlands = get_coordinates_fast("Westlands")
    karen = get_coordinates_fast("Karen")
    distance = calculate_distance(westlands, karen)
    print(f"Westlands → Karen: {distance:.2f} km")
