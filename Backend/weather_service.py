import requests

def get_weather(lat=None, lon=None):
    """
    Fetch current weather from Open-Meteo API (free, no API key needed).
    Uses device coordinates if provided, otherwise defaults to Kerala, India.

    Returns:
        dict with temperature, humidity, rainfall, wind_speed
    """

    # Default to Kerala, India (black pepper heartland) if no location given
    latitude  = lat if lat is not None else 10.8505
    longitude = lon if lon is not None else 76.2711

    try:
        url = (
            f"https://api.open-meteo.com/v1/forecast"
            f"?latitude={latitude}"
            f"&longitude={longitude}"
            f"&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m"
            f"&timezone=auto"
        )

        response = requests.get(url, timeout=5)
        data = response.json()
        current = data['current']

        return {
            "temperature": round(float(current['temperature_2m']), 1),
            "humidity":    round(float(current['relative_humidity_2m']), 1),
            "rainfall":    round(float(current['rain']), 1),
            "wind_speed":  round(float(current['wind_speed_10m']), 1),
        }

    except Exception as e:
        print(f"Weather fetch error: {e}")
        # Fallback default values
        return {
            "temperature": 27.0,
            "humidity":    75.0,
            "rainfall":    10.0,
            "wind_speed":  8.0,
        }