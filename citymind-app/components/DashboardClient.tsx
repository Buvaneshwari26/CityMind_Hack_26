"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { fetchWeather, fetchAirQuality, degToCompass } from "@/lib/weatherService";
import type { WeatherData, AirQualityData } from "@/lib/weatherService";
import { computeCascadeRisk, getRiskColor } from "@/lib/predictionEngine";
import type { CascadeRisks } from "@/lib/predictionEngine";
import { reverseGeocode, searchCity } from "@/lib/geocoder";
import type { GeoLocation } from "@/lib/geocoder";
import { speakBriefing, generateBriefingText } from "@/lib/voiceAssistant";
import MapView from "./MapView";
import CascadeViz from "./CascadeViz";
import ForecastChart from "./ForecastChart";

export default function DashboardClient() {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [aq, setAq] = useState<AirQualityData | null>(null);
  const [risks, setRisks] = useState<CascadeRisks | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<GeoLocation[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [aiSteps, setAiSteps] = useState<string[]>([]);
  const [simMode, setSimMode] = useState(false);
  const [predTab, setPredTab] = useState<"30m"|"1h"|"3h">("30m");
  const intervalRef = useRef<NodeJS.Timeout|null>(null);

  const analyzeCity = useCallback(async (loc: GeoLocation) => {
    setLoading(true);
    setAiSteps([]);
    const steps = [
      "📡 Fetching live weather data...",
      "🌊 Analyzing precipitation & flood risk...",
      "🚗 Mapping traffic congestion...",
      "🚑 Estimating emergency response delays...",
      "🏥 Predicting hospital load...",
      "✅ Analysis complete!"
    ];
    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 300));
      setAiSteps(prev => [...prev, steps[i]]);
    }
    try {
      const [w, a] = await Promise.all([fetchWeather(loc.lat, loc.lon), fetchAirQuality(loc.lat, loc.lon)]);
      setWeather(w);
      setAq(a);
      const r = computeCascadeRisk(w, a, simMode, simMode ? 3 : 1);
      setRisks(r);
      setLocation(loc);
      setLastUpdate(new Date());
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [simMode]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async pos => {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          analyzeCity(loc);
        },
        async () => {
          const fallback: GeoLocation = { name:"Chennai", country:"India", lat:13.0827, lon:80.2707, displayName:"Chennai, India" };
          analyzeCity(fallback);
        }
      );
    } else {
      analyzeCity({ name:"Chennai", country:"India", lat:13.0827, lon:80.2707, displayName:"Chennai, India" });
    }
  }, [analyzeCity]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => { if (location) analyzeCity(location); }, 60000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [location, analyzeCity]);

  async function handleSearch(q: string) {
    setSearchQ(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const res = await searchCity(q);
      setSearchResults(res.slice(0, 5));
      setShowSearch(true);
    } catch { setSearchResults([]); }
  }

  function handleVoice() {
    if (!weather || !aq || !risks || !location) return;
    const text = generateBriefingText(location.name, weather.temperature, weather.description, weather.precipitation, aq.aqi, risks.overall, risks.label);
    speakBriefing(text);
  }

  function runSimulation() {
    setSimMode(true);
    if (location) {
      setTimeout(() => {
        if (weather && aq) {
          const r = computeCascadeRisk(weather, aq, true, 3);
          setRisks(r);
        }
      }, 500);
      setTimeout(() => setSimMode(false), 10000);
    }
  }

  const futureScore = risks ? (predTab === "30m" ? risks.futureRisk.t30 : predTab === "1h" ? risks.futureRisk.t60 : risks.futureRisk.t180) : 0;

  return (
    <div className="h-screen flex flex-col bg-[#F5F7FF] overflow-hidden">
      {/* Top Navbar */}
      <nav className="h-14 px-4 flex items-center justify-between bg-white/80 backdrop-blur border-b border-gray-100 z-50 shrink-0">
        <Link href="/" className="font-[var(--font-heading)] font-extrabold text-lg text-[#08111F]">🌆 CityMind</Link>
        <div className="relative flex-1 max-w-md mx-4">
          <input type="text" value={searchQ} onChange={e => handleSearch(e.target.value)} onFocus={() => setShowSearch(true)}
            placeholder="Search any city..." className="w-full px-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1A5CFF]" />
          {showSearch && searchResults.length > 0 && (
            <div className="absolute top-full mt-1 left-0 w-full bg-white rounded-xl shadow-xl border z-50 max-h-60 overflow-y-auto">
              {searchResults.map((r, i) => (
                <button key={i} onClick={() => { analyzeCity(r); setShowSearch(false); setSearchQ(r.name); setSearchResults([]); }}
                  className="w-full text-left px-4 py-3 hover:bg-blue-50 text-sm border-b last:border-0 transition">
                  <span className="font-semibold">{r.name}</span>
                  <span className="text-[#3D4F6B] ml-1 text-xs">{r.country}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {location && <span className="text-sm font-semibold text-[#08111F] hidden md:block">📍 {location.name}</span>}
          <Link href="/compare" className="text-xs px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg font-semibold hover:bg-indigo-100">Compare</Link>
          <Link href="/" className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg font-semibold hover:bg-gray-200">Home</Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[280px_1fr_300px] overflow-hidden">
        {/* Left Panel */}
        <aside className="overflow-y-auto p-3 space-y-3 hidden md:block border-r border-gray-100 bg-white/50">
          {/* City Info */}
          <div className="glass rounded-xl p-4">
            <h2 className="font-[var(--font-heading)] font-extrabold text-xl">{location?.name || "Loading..."}</h2>
            <p className="text-sm text-[#3D4F6B]">{location?.country} • {lastUpdate ? lastUpdate.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "--:--"}</p>
            {lastUpdate && <p className="text-xs text-green-600 mt-1">● Live — refreshes every 60s</p>}
          </div>
          {/* Weather */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-2">🌦️ Weather</h3>
            {weather ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{weather.emoji}</span>
                  <div>
                    <div className="text-3xl font-extrabold">{weather.temperature}°C</div>
                    <div className="text-sm text-[#3D4F6B]">{weather.description}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                  <div><span className="font-semibold block">Humidity</span>{weather.humidity}%</div>
                  <div><span className="font-semibold block">Wind</span>{weather.windSpeed}km/h {degToCompass(weather.windDirection)}</div>
                  <div><span className="font-semibold block">Precip</span>{weather.precipitation}mm</div>
                  <div><span className="font-semibold block">Pressure</span>{weather.pressure}hPa</div>
                  <div><span className="font-semibold block">Clouds</span>{weather.cloudCover}%</div>
                  <div><span className="font-semibold block">Visibility</span>{weather.visibility}km</div>
                </div>
              </>
            ) : <div className="skeleton h-24 w-full" />}
          </div>
          {/* Air Quality */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-2">😷 Air Quality</h3>
            {aq ? (
              <>
                <div className="text-2xl font-extrabold" style={{color:aq.color}}>AQI {aq.aqi}</div>
                <div className="text-sm text-[#3D4F6B] mb-2">{aq.label}</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>PM2.5: <b>{aq.pm25}</b> µg/m³</div>
                  <div>PM10: <b>{aq.pm10}</b> µg/m³</div>
                  <div>NO₂: <b>{aq.no2}</b> µg/m³</div>
                  <div>O₃: <b>{aq.o3}</b> µg/m³</div>
                </div>
              </>
            ) : <div className="skeleton h-20 w-full" />}
          </div>
          {/* Forecast Chart */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-2">📊 6-Hour Forecast</h3>
            {weather ? <ForecastChart weather={weather} /> : <div className="skeleton h-32 w-full" />}
          </div>
        </aside>

        {/* Center Map */}
        <main className="relative overflow-hidden">
          {location ? (
            <MapView lat={location.lat} lon={location.lon} risks={risks} onClickLocation={async (lat, lon) => {
              const loc = await reverseGeocode(lat, lon);
              analyzeCity(loc);
            }} />
          ) : <div className="w-full h-full flex items-center justify-center"><div className="skeleton w-full h-full" /></div>}
          {/* Score Overlay */}
          {risks && (
            <div className="absolute top-3 right-3 glass rounded-xl px-4 py-2 z-10">
              <span className="text-sm font-bold">Urban Risk: </span>
              <span className="text-lg font-extrabold" style={{ color: getRiskColor(risks.overall) }}>{risks.overall}/100</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full text-white font-bold" style={{ backgroundColor: getRiskColor(risks.overall) }}>{risks.label}</span>
            </div>
          )}
          {/* Cascade Chain Overlay */}
          {risks && (
            <div className="absolute bottom-3 left-3 right-3 z-10">
              <CascadeViz risks={risks} simMode={simMode} />
            </div>
          )}
        </main>

        {/* Right Panel */}
        <aside className="overflow-y-auto p-3 space-y-3 hidden md:block border-l border-gray-100 bg-white/50">
          {/* Safety Score Gauge */}
          <div className="glass rounded-xl p-4 text-center">
            <h3 className="font-bold text-sm mb-2">🛡️ Safety Score</h3>
            {risks ? (
              <>
                <svg viewBox="0 0 200 120" className="w-full h-28">
                  <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#e5e7eb" strokeWidth="16" strokeLinecap="round" />
                  <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={getRiskColor(risks.overall)} strokeWidth="16" strokeLinecap="round"
                    strokeDasharray={`${(100-risks.overall)*2.51} 251`} />
                  <text x="100" y="95" textAnchor="middle" fontSize="28" fontWeight="800" fill={getRiskColor(risks.overall)}>{100-risks.overall}</text>
                  <text x="100" y="115" textAnchor="middle" fontSize="11" fill="#3D4F6B">/ 100 Safe</text>
                </svg>
                <p className="text-xs text-[#3D4F6B] mt-1">
                  {risks.overall >= 60 ? "⚠️ Avoid non-essential travel." : risks.overall >= 35 ? "Proceed with caution." : "✅ Safe for normal activity."}
                </p>
              </>
            ) : <div className="skeleton h-28 w-full" />}
          </div>
          {/* Risk Breakdown */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-3">📊 Risk Breakdown</h3>
            {risks ? (
              <div className="space-y-2">
                {[
                  { label: "🌊 Flood", val: risks.flood },
                  { label: "🚰 Drainage", val: risks.drainage },
                  { label: "🚗 Traffic", val: risks.traffic },
                  { label: "🚑 Ambulance", val: risks.ambulance },
                  { label: "🏥 Hospital", val: risks.hospital },
                ].map((r, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs font-semibold"><span>{r.label}</span><span>{r.val}%</span></div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full rounded-full risk-bar-fill" style={{ width: `${r.val}%`, backgroundColor: getRiskColor(r.val) }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="skeleton h-32 w-full" />}
          </div>
          {/* AI Insights */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-2">🧠 AI Insights</h3>
            {risks ? (
              <ul className="space-y-1">
                {risks.insights.map((ins, i) => <li key={i} className="text-xs text-[#3D4F6B] leading-relaxed">{ins}</li>)}
              </ul>
            ) : <div className="skeleton h-16 w-full" />}
          </div>
          {/* Future Prediction */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-2">⏳ Future Prediction</h3>
            <div className="flex gap-1 mb-2">
              {(["30m","1h","3h"] as const).map(t => (
                <button key={t} onClick={() => setPredTab(t)}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition ${predTab===t ? "bg-[#1A5CFF] text-white" : "bg-gray-100 text-[#3D4F6B]"}`}>{t}</button>
              ))}
            </div>
            <div className="text-center">
              <div className="text-2xl font-extrabold" style={{ color: getRiskColor(futureScore) }}>{futureScore}/100</div>
              <p className="text-xs text-[#3D4F6B]">Predicted risk in {predTab}</p>
            </div>
          </div>
          {/* AI Processing Steps */}
          <div className="glass rounded-xl p-4">
            <h3 className="font-bold text-sm mb-2">⚙️ AI Engine</h3>
            <div className="space-y-1">
              {aiSteps.map((s, i) => <div key={i} className="text-xs text-[#3D4F6B]">{s}</div>)}
              {loading && <div className="text-xs text-blue-500 animate-pulse">Processing...</div>}
            </div>
          </div>
          {/* Action Buttons */}
          <div className="space-y-2">
            <button onClick={handleVoice} className="w-full py-2.5 bg-[#1A5CFF] text-white text-sm font-bold rounded-xl hover:bg-[#1653d6] transition">
              🎤 Voice Briefing
            </button>
            <button onClick={runSimulation} className="w-full py-2.5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-sm font-bold rounded-xl hover:opacity-90 transition">
              {simMode ? "⚡ Simulation Running..." : "🔥 Run Storm Simulation"}
            </button>
            <button onClick={() => location && analyzeCity(location)} className="w-full py-2.5 border border-gray-200 text-sm font-semibold rounded-xl hover:bg-gray-50 transition">
              🔄 Refresh Data
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
