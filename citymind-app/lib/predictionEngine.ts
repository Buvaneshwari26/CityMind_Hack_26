import type { WeatherData, AirQualityData } from "./weatherService";

export interface CascadeRisks {
  flood: number;
  drainage: number;
  traffic: number;
  ambulance: number;
  hospital: number;
  overall: number;
  label: "Safe" | "Moderate" | "High Risk" | "Critical";
  color: string;
  insights: string[];
  futureRisk: { t30: number; t60: number; t180: number };
}

export function computeCascadeRisk(
  weather: WeatherData,
  aq: AirQualityData,
  simMode = false,
  simIntensity = 1
): CascadeRisks {
  const precip = simMode ? weather.precipitation * simIntensity : weather.precipitation;
  const humidity = weather.humidity;
  const wind = weather.windSpeed;
  const aqi = aq.aqi;

  // 1. Flood Risk
  let flood = 0;
  if (precip >= 15) flood = 90 + Math.min(10, (precip - 15) * 0.5);
  else if (precip >= 7.5) flood = 50 + ((precip - 7.5) / 7.5) * 40;
  else if (precip >= 2.5) flood = 10 + ((precip - 2.5) / 5) * 40;
  else flood = (precip / 2.5) * 10;
  if (humidity > 80) flood += (humidity - 80) * 0.5;
  const heavyCodes = [65, 67, 82, 95, 96, 99];
  if (heavyCodes.includes(weather.weatherCode)) flood *= 1.3;
  flood = Math.min(100, Math.max(0, Math.round(flood)));

  // 2. Drainage Stress
  let drainage = flood * 0.85 + (humidity - 50) * 0.3;
  if (precip > 5) drainage += 15;
  drainage = Math.min(100, Math.max(0, Math.round(drainage)));

  // 3. Traffic Congestion
  let traffic = 0;
  if (precip >= 5) traffic = 30 + ((precip - 5) / 10) * 50;
  else traffic = (precip / 5) * 30;
  if (wind > 40) traffic += (wind - 40) * 0.4;
  if (flood > 50) traffic += (flood - 50) * 0.4;
  traffic = Math.min(100, Math.max(0, Math.round(traffic)));

  // 4. Ambulance Delay
  let ambulance = flood * 0.5 + traffic * 0.5;
  if (simMode) ambulance = Math.min(100, ambulance * simIntensity);
  ambulance = Math.min(100, Math.max(0, Math.round(ambulance)));

  // 5. Hospital Load
  let hospital = ambulance * 0.7 + (aqi / 500) * 30;
  hospital = Math.min(100, Math.max(0, Math.round(hospital)));

  // Overall weighted
  const overall = Math.round(
    flood * 0.30 +
    drainage * 0.15 +
    traffic * 0.25 +
    ambulance * 0.20 +
    hospital * 0.10
  );

  let label: CascadeRisks["label"] = "Safe";
  let color = "#10B981";
  if (overall >= 80) { label = "Critical"; color = "#7C0000"; }
  else if (overall >= 60) { label = "High Risk"; color = "#EF4444"; }
  else if (overall >= 35) { label = "Moderate"; color = "#F59E0B"; }

  // Insights
  const insights: string[] = [];
  if (precip >= 7.5) insights.push(`⚠️ Precipitation at ${precip}mm/hr exceeds drainage capacity — localized flooding expected.`);
  if (humidity > 80) insights.push(`💧 Humidity ${humidity}% indicates saturated ground — flood risk elevated.`);
  if (traffic > 50) insights.push(`🚗 Traffic congestion ${traffic}% — emergency vehicle routes may be compromised.`);
  if (ambulance > 60) insights.push(`🚑 Ambulance delay risk ${ambulance}% — consider pre-positioning emergency units.`);
  if (aqi > 150) insights.push(`😷 AQI ${aqi} is unhealthy — hospital respiratory cases likely to increase.`);
  if (wind > 50) insights.push(`💨 Wind speed ${wind}km/h — road visibility and driving conditions hazardous.`);
  if (insights.length === 0) insights.push("✅ All urban systems operating within normal parameters.");

  // Future projections
  const futureRisk = {
    t30: Math.min(100, Math.round(overall * 1.1)),
    t60: Math.min(100, Math.round(overall * 1.25)),
    t180: Math.min(100, Math.round(overall * (weather.hourlyPrecip[2] > weather.precipitation ? 1.4 : 0.85))),
  };

  return { flood, drainage, traffic, ambulance, hospital, overall, label, color, insights, futureRisk };
}

export function getRiskColor(score: number): string {
  if (score >= 80) return "#7C0000";
  if (score >= 60) return "#EF4444";
  if (score >= 35) return "#F59E0B";
  return "#10B981";
}

export function getRiskBg(score: number): string {
  if (score >= 80) return "bg-red-900/20 border-red-800";
  if (score >= 60) return "bg-red-500/20 border-red-500";
  if (score >= 35) return "bg-yellow-500/20 border-yellow-500";
  return "bg-green-500/20 border-green-500";
}
