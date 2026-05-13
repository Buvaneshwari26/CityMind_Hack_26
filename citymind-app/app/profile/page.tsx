"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [savedLocations, setSavedLocations] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { getCurrentUser, getUserProfile } = await import("@/firebase/authService");
        const u = getCurrentUser();
        if (u) {
          setUser(u);
          const profile = await getUserProfile(u.uid);
          if (profile?.savedLocations) setSavedLocations(profile.savedLocations);
        }
      } catch {
        // Auth not available
      }
      setLoaded(true);
    })();
  }, []);

  async function handleLogout() {
    const { logOut } = await import("@/firebase/authService");
    await logOut();
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-[#F5F7FF]">
      <nav className="h-14 px-6 flex items-center justify-between bg-white/80 backdrop-blur border-b border-gray-100">
        <button onClick={() => router.push("/")} className="font-[var(--font-heading)] font-extrabold text-lg text-[#08111F]">
          🌆 CityMind
        </button>
        <div className="flex gap-2">
          <button onClick={() => router.push("/dashboard")} className="text-sm px-4 py-2 bg-[#1A5CFF] text-white rounded-lg font-semibold">
            Dashboard
          </button>
          <button onClick={() => router.push("/")} className="text-sm px-4 py-2 bg-gray-100 rounded-lg font-semibold">
            Home
          </button>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="font-[var(--font-heading)] font-extrabold text-3xl text-[#08111F] mb-8">👤 Profile</h1>

        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="font-bold text-lg mb-4">Account Info</h2>
          {!loaded ? (
            <div className="skeleton h-20 w-full" />
          ) : user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#1A5CFF] flex items-center justify-center text-white text-xl font-bold">
                  {(user.displayName || "U")[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-lg">{user.displayName || "User"}</div>
                  <div className="text-sm text-[#3D4F6B]">{user.email}</div>
                </div>
              </div>
              <button onClick={handleLogout}
                className="mt-4 px-6 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition text-sm">
                Sign Out
              </button>
            </div>
          ) : (
            <div>
              <p className="text-[#3D4F6B] mb-4">You are browsing as a guest. Sign in to save locations and preferences.</p>
              <div className="flex gap-2">
                <button onClick={() => router.push("/login")} className="px-6 py-2 bg-[#1A5CFF] text-white rounded-xl font-semibold hover:bg-[#1653d6] transition text-sm">
                  Sign In
                </button>
                <button onClick={() => router.push("/signup")} className="px-6 py-2 border border-[#1A5CFF] text-[#1A5CFF] rounded-xl font-semibold hover:bg-blue-50 transition text-sm">
                  Sign Up
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="font-bold text-lg mb-4">⭐ Saved Locations</h2>
          {savedLocations.length > 0 ? (
            <div className="space-y-2">
              {savedLocations.map((loc, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <span className="font-semibold">{loc.name}</span>
                    <span className="text-xs text-[#3D4F6B] ml-2">{loc.country}</span>
                  </div>
                  <button onClick={() => router.push("/dashboard")} className="text-xs px-3 py-1 bg-[#1A5CFF] text-white rounded-lg font-semibold">
                    Analyze
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#3D4F6B]">No saved locations yet. Use the dashboard to analyze and save cities.</p>
          )}
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="font-bold text-lg mb-4">ℹ️ About CityMind</h2>
          <p className="text-sm text-[#3D4F6B] leading-relaxed">
            CityMind is an AI-powered urban intelligence platform that predicts cascading city failures before they happen.
            It uses real-time data from Open-Meteo weather API, air quality sensors, and geolocation services to provide
            live risk assessments for flood, traffic, emergency response, and hospital load.
          </p>
          <div className="mt-4 text-xs text-[#3D4F6B] space-y-1">
            <div>🌦️ Weather: Open-Meteo API (free, no key required)</div>
            <div>😷 Air Quality: Open-Meteo AQ API</div>
            <div>🗺️ Maps: OpenStreetMap + Leaflet</div>
            <div>📍 Geocoding: Nominatim</div>
            <div>🔐 Auth: Local storage (Firebase-ready)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
