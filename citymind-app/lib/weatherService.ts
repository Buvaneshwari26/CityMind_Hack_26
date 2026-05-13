export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  description: string;
  emoji: string;
  pressure: number;
  cloudCover: number;
  visibility: number;
  uvIndex: number;
  hourlyPrecip: number[];
  hourlyTemp: number[];
  hourlyTimes: string[];
}

export interface AirQualityData {
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  co: number;
  label: string;
  color: string;
}

const WMO_CODES: Record<number, { desc: string; emoji: string }> = {
  0: { desc: "Clear sky", emoji: "☀️" },
  1: { desc: "Mainly clear", emoji: "🌤️" },
  2: { desc: "Partly cloudy", emoji: "⛅" },
  3: { desc: "Overcast", emoji: "☁️" },
  45: { desc: "Fog", emoji: "🌫️" },
  48: { desc: "Rime fog", emoji: "🌫️" },
  51: { desc: "Light drizzle", emoji: "🌦️" },
  53: { desc: "Moderate drizzle", emoji: "🌦️" },
  55: { desc: "Dense drizzle", emoji: "🌧️" },
  61: { desc: "Slight rain", emoji: "🌦️" },
  63: { desc: "Moderate rain", emoji: "🌧️" },
  65: { desc: "Heavy rain", emoji: "🌧️" },
  71: { desc: "Slight snow", emoji: "🌨️" },
  73: { desc: "Moderate snow", emoji: "❄️" },
  75: { desc: "Heavy snow", emoji: "❄️" },
  80: { desc: "Rain showers", emoji: "🌦️" },
  81: { desc: "Moderate showers", emoji: "🌧️" },
  82: { desc: "Violent showers", emoji: "⛈️" },
  95: { desc: "Thunderstorm", emoji: "⛈️" },
  96: { desc: "Thunderstorm w/ hail", emoji: "⛈️" },
  99: { desc: "Thunderstorm heavy hail", emoji: "⛈️" },
};

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&hourly=temperature_2m,relativehumidity_2m,precipitation,weathercode,windspeed_10m,` +
    `winddirection_10m,cloudcover,pressure_msl,apparent_temperature,uv_index,visibility` +
    `&current_weather=true&timezone=auto&forecast_days=1`;

  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  const data = await res.json();

  const cw = data.current_weather;
  const h = data.hourly;
  // Find nearest hour index
  const now = new Date();
  const idx = h.time.findIndex((t: string) => new Date(t) >= now);
  const safeIdx = idx >= 0 ? idx : 0;

  const code = cw.weathercode ?? 0;
  const meta = WMO_CODES[code] ?? { desc: "Unknown", emoji: "❓" };

  return {
    temperature: Math.round(cw.temperature),
    feelsLike: Math.round(h.apparent_temperature?.[safeIdx] ?? cw.temperature),
    humidity: h.relativehumidity_2m?.[safeIdx] ?? 0,
    precipitation: h.precipitation?.[safeIdx] ?? 0,
    windSpeed: Math.round((h.windspeed_10m?.[safeIdx] ?? 0) * 3.6),
    windDirection: h.winddirection_10m?.[safeIdx] ?? 0,
    weatherCode: code,
    description: meta.desc,
    emoji: meta.emoji,
    pressure: Math.round(h.pressure_msl?.[safeIdx] ?? 1013),
    cloudCover: h.cloudcover?.[safeIdx] ?? 0,
    visibility: Math.round((h.visibility?.[safeIdx] ?? 10000) / 1000),
    uvIndex: h.uv_index?.[safeIdx] ?? 0,
    hourlyPrecip: h.precipitation?.slice(safeIdx, safeIdx + 6) ?? [],
    hourlyTemp: h.temperature_2m?.slice(safeIdx, safeIdx + 6) ?? [],
    hourlyTimes: h.time?.slice(safeIdx, safeIdx + 6) ?? [],
  };
}

export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityData> {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
    `&hourly=pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide,us_aqi&timezone=auto&forecast_days=1`;

  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`AQ API error: ${res.status}`);
  const data = await res.json();

  const h = data.hourly;
  const now = new Date();
  const idx = Math.max(0, h.time?.findIndex((t: string) => new Date(t) >= now) ?? 0);

  const aqi = h.us_aqi?.[idx] ?? 0;
  let label = "Good";
  let color = "#10B981";
  if (aqi > 300) { label = "Hazardous"; color = "#7C0000"; }
  else if (aqi > 200) { label = "Very Unhealthy"; color = "#B71C1C"; }
  else if (aqi > 150) { label = "Unhealthy"; color = "#EF4444"; }
  else if (aqi > 100) { label = "Sensitive Groups"; color = "#FF9800"; }
  else if (aqi > 50) { label = "Moderate"; color = "#F59E0B"; }

  return {
    aqi,
    pm25: +(h.pm2_5?.[idx] ?? 0).toFixed(1),
    pm10: +(h.pm10?.[idx] ?? 0).toFixed(1),
    no2: +(h.nitrogen_dioxide?.[idx] ?? 0).toFixed(1),
    o3: +(h.ozone?.[idx] ?? 0).toFixed(1),
    co: +(h.carbon_monoxide?.[idx] ?? 0).toFixed(1),
    label,
    color,
  };
}

export function degToCompass(deg: number): string {
  const dirs = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
}
