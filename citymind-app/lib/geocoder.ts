export interface GeoLocation {
  name: string;
  country: string;
  lat: number;
  lon: number;
  displayName: string;
}

export async function searchCity(query: string): Promise<GeoLocation[]> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`;
  const res = await fetch(url, {
    headers: { "User-Agent": "CityMind/1.0 (hackathon-project)" },
  });
  if (!res.ok) throw new Error("Geocoding failed");
  const data = await res.json();
  return data.map((p: any) => ({
    name: p.address?.city || p.address?.town || p.address?.village || p.name,
    country: p.address?.country || "",
    lat: parseFloat(p.lat),
    lon: parseFloat(p.lon),
    displayName: p.display_name,
  }));
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocation> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`;
  const res = await fetch(url, {
    headers: { "User-Agent": "CityMind/1.0 (hackathon-project)" },
  });
  if (!res.ok) throw new Error("Reverse geocoding failed");
  const data = await res.json();
  return {
    name: data.address?.city || data.address?.town || data.address?.village || "Unknown",
    country: data.address?.country || "",
    lat,
    lon,
    displayName: data.display_name || "",
  };
}

export const PRESET_CITIES: GeoLocation[] = [
  { name: "Chennai", country: "India", lat: 13.0827, lon: 80.2707, displayName: "Chennai, Tamil Nadu, India" },
  { name: "Mumbai", country: "India", lat: 19.0760, lon: 72.8777, displayName: "Mumbai, Maharashtra, India" },
  { name: "Delhi", country: "India", lat: 28.6139, lon: 77.2090, displayName: "New Delhi, India" },
  { name: "Bangalore", country: "India", lat: 12.9716, lon: 77.5946, displayName: "Bengaluru, Karnataka, India" },
  { name: "Kolkata", country: "India", lat: 22.5726, lon: 88.3639, displayName: "Kolkata, West Bengal, India" },
  { name: "New York", country: "USA", lat: 40.7128, lon: -74.0060, displayName: "New York City, USA" },
  { name: "London", country: "UK", lat: 51.5074, lon: -0.1278, displayName: "London, England, UK" },
  { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, displayName: "Tokyo, Japan" },
];
