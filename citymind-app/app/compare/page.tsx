"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchWeather, fetchAirQuality } from "@/lib/weatherService";
import { computeCascadeRisk, getRiskColor } from "@/lib/predictionEngine";
import { PRESET_CITIES } from "@/lib/geocoder";
import type { WeatherData, AirQualityData } from "@/lib/weatherService";
import type { CascadeRisks } from "@/lib/predictionEngine";
import type { GeoLocation } from "@/lib/geocoder";

interface CityData {
  location: GeoLocation;
  weather: WeatherData | null;
  aq: AirQualityData | null;
  risks: CascadeRisks | null;
  loading: boolean;
}

const defaultCities = PRESET_CITIES.slice(0, 4); // Chennai, Mumbai, Delhi, Bangalore

export default function ComparePage() {
  const [cities, setCities] = useState<CityData[]>(
    defaultCities.map(c => ({ location: c, weather: null, aq: null, risks: null, loading: true }))
  );

  useEffect(() => {
    cities.forEach((city, idx) => {
      if (city.loading) {
        (async () => {
          try {
            const [w, a] = await Promise.all([
              fetchWeather(city.location.lat, city.location.lon),
              fetchAirQuality(city.location.lat, city.location.lon),
            ]);
            const r = computeCascadeRisk(w, a);
            setCities(prev => {
              const next = [...prev];
              next[idx] = { ...next[idx], weather: w, aq: a, risks: r, loading: false };
              return next;
            });
          } catch {
            setCities(prev => {
              const next = [...prev];
              next[idx] = { ...next[idx], loading: false };
              return next;
            });
          }
        })();
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-[#F5F7FF]">
      <nav className="h-14 px-6 flex items-center justify-between bg-white/80 backdrop-blur border-b border-gray-100">
        <Link href="/" className="font-[var(--font-heading)] font-extrabold text-lg text-[#08111F]">🌆 CityMind</Link>
        <div className="flex gap-2">
          <Link href="/dashboard" className="text-sm px-4 py-2 bg-[#1A5CFF] text-white rounded-lg font-semibold">Dashboard</Link>
          <Link href="/" className="text-sm px-4 py-2 bg-gray-100 rounded-lg font-semibold">Home</Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="font-[var(--font-heading)] font-extrabold text-3xl text-[#08111F] mb-2">📊 Compare Cities</h1>
        <p className="text-[#3D4F6B] mb-8">Live comparison of urban risk metrics across major Indian cities</p>

        {/* City Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cities.map((city, i) => (
            <div key={i} className="glass rounded-2xl p-5 relative">
              {city.loading && <div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-2xl z-10"><div className="skeleton w-3/4 h-4" /></div>}
              <h3 className="font-extrabold text-lg">{city.location.name}</h3>
              <p className="text-xs text-[#3D4F6B] mb-3">{city.location.country}</p>
              {city.weather && (
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-3xl">{city.weather.emoji}</span>
                  <div>
                    <div className="text-2xl font-extrabold">{city.weather.temperature}°C</div>
                    <div className="text-xs text-[#3D4F6B]">{city.weather.description}</div>
                  </div>
                </div>
              )}
              {city.risks && (
                <>
                  <div className="text-center mb-3">
                    <div className="text-3xl font-extrabold" style={{ color: getRiskColor(city.risks.overall) }}>{city.risks.overall}</div>
                    <span className="text-xs px-2 py-0.5 rounded-full text-white font-bold" style={{ backgroundColor: getRiskColor(city.risks.overall) }}>{city.risks.label}</span>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { label: "🌊 Flood", val: city.risks.flood },
                      { label: "🚗 Traffic", val: city.risks.traffic },
                      { label: "🚑 Emergency", val: city.risks.ambulance },
                      { label: "🏥 Hospital", val: city.risks.hospital },
                    ].map((r, j) => (
                      <div key={j}>
                        <div className="flex justify-between text-xs font-semibold"><span>{r.label}</span><span>{r.val}%</span></div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${r.val}%`, backgroundColor: getRiskColor(r.val) }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {city.aq && <div className="mt-3 text-xs">AQI: <span className="font-bold" style={{ color: city.aq.color }}>{city.aq.aqi}</span> ({city.aq.label})</div>}
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 font-bold">Metric</th>
                {cities.map((c, i) => <th key={i} className="p-4 font-bold text-center">{c.location.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {["temperature","humidity","precipitation","windSpeed"].map(key => (
                <tr key={key} className="border-t border-gray-100">
                  <td className="p-4 font-semibold capitalize">{key === "windSpeed" ? "Wind Speed" : key}</td>
                  {cities.map((c, i) => (
                    <td key={i} className="p-4 text-center">
                      {c.weather ? (c.weather as any)[key] + (key === "temperature" ? "°C" : key === "humidity" ? "%" : key === "precipitation" ? "mm" : "km/h") : "—"}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-gray-100 bg-blue-50/50">
                <td className="p-4 font-bold">Overall Risk</td>
                {cities.map((c, i) => (
                  <td key={i} className="p-4 text-center font-extrabold" style={{ color: c.risks ? getRiskColor(c.risks.overall) : "#999" }}>
                    {c.risks ? c.risks.overall + "/100" : "—"}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-gray-100">
                <td className="p-4 font-bold">AQI</td>
                {cities.map((c, i) => (
                  <td key={i} className="p-4 text-center font-bold" style={{ color: c.aq?.color || "#999" }}>
                    {c.aq ? c.aq.aqi : "—"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
