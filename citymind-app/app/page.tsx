"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const stats = [
  { label: "Cities Monitored", value: "150+", icon: "🏙️" },
  { label: "Live Predictions", value: "24/7", icon: "🧠" },
  { label: "Risk Factors Tracked", value: "12+", icon: "📊" },
  { label: "Emergency Coverage", value: "Real-Time", icon: "🚨" },
];

const features = [
  { icon: "🌧️", title: "Live Weather Engine", desc: "Real-time rainfall, humidity, wind, and storm tracking using Open-Meteo API." },
  { icon: "🚗", title: "Traffic Intelligence", desc: "Congestion mapping and road condition analysis from live data sources." },
  { icon: "🔥", title: "Cascade Prediction", desc: "AI predicts how rain → floods → traffic → ambulance delays → hospital overload." },
  { icon: "🗺️", title: "Interactive Maps", desc: "Click anywhere on the map to analyze risk zones with real-time heatmaps." },
  { icon: "📊", title: "Safety Score", desc: "Dynamic 0-100 urban safety score calculated from multiple live data sources." },
  { icon: "🎤", title: "Voice Assistant", desc: "AI narrates city conditions and safety recommendations using speech synthesis." },
];

const cascadeSteps = [
  { emoji: "🌧️", label: "Heavy Rain", color: "#3B82F6" },
  { emoji: "🚰", label: "Drainage Stress", color: "#6366F1" },
  { emoji: "🚗", label: "Traffic Jam", color: "#F59E0B" },
  { emoji: "🚑", label: "Ambulance Delay", color: "#EF4444" },
  { emoji: "🏥", label: "Hospital Overload", color: "#7C0000" },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDemoStep(prev => (prev + 1) % cascadeSteps.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F7FF]">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 px-6 py-4 flex items-center justify-between ${scrolled ? "bg-white/80 backdrop-blur-lg shadow-sm" : "bg-transparent"}`}>
        <div className="font-[var(--font-heading)] font-extrabold text-xl tracking-tight text-[#08111F]">
          🌆 CityMind
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="px-4 py-2 text-sm font-semibold text-[#1A5CFF] border border-[#1A5CFF] rounded-lg hover:bg-blue-50 transition">
            Login
          </Link>
          <Link href="/signup" className="px-4 py-2 text-sm font-semibold text-white bg-[#1A5CFF] rounded-lg hover:bg-[#1653d6] transition">
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-16 px-6 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center min-h-[85vh]">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
          <p className="text-sm font-semibold text-[#1A5CFF] tracking-widest uppercase mb-2">AI-Powered Urban Intelligence</p>
          <h1 className="font-[var(--font-heading)] font-extrabold text-5xl md:text-6xl leading-tight text-[#08111F] mb-4">
            CityMind
          </h1>
          <p className="text-2xl font-semibold text-[#3D4F6B] mb-2">Predict. Simulate. Adapt. Govern.</p>
          <p className="text-lg text-[#3D4F6B] mb-8 max-w-lg">
            AI-powered urban intelligence that predicts cascading city failures <span className="font-bold text-[#08111F]">before they happen</span>.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard" className="px-6 py-3 bg-[#1A5CFF] text-white font-bold rounded-xl hover:bg-[#1653d6] transition shadow-lg shadow-blue-200">
              🚀 Start Live Analysis
            </Link>
            <Link href="/login" className="px-6 py-3 border-2 border-[#1A5CFF] text-[#1A5CFF] font-bold rounded-xl hover:bg-blue-50 transition">
              Login
            </Link>
          </div>
        </motion.div>

        {/* Live Demo Card */}
        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
          className="glass rounded-2xl p-6 relative"
        >
          <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-3 py-1 rounded-full animate-pulse font-semibold">
            ● LIVE DEMO
          </div>
          <h3 className="font-bold text-lg mb-4 text-[#08111F]">Cascade Failure Prediction</h3>
          <div className="flex items-center justify-between gap-2">
            {cascadeSteps.map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center flex-1">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all duration-500 relative ${i <= demoStep ? "scale-110 shadow-lg" : "opacity-40 scale-90"}`}
                  style={{ backgroundColor: i <= demoStep ? step.color + "20" : "#f0f0f0", border: i <= demoStep ? `2px solid ${step.color}` : "2px solid transparent" }}>
                  {step.emoji}
                  {i === demoStep && <span className="absolute inset-0 rounded-full border-2 animate-ping" style={{ borderColor: step.color }}></span>}
                </div>
                <span className={`text-xs mt-1 font-semibold transition-all ${i <= demoStep ? "text-[#08111F]" : "text-gray-400"}`}>{step.label}</span>
                {i < cascadeSteps.length - 1 && (
                  <span className={`absolute text-lg ${i <= demoStep ? "text-[#08111F]" : "text-gray-300"}`} style={{ transform: "translateX(30px)" }}>→</span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-[#3D4F6B]">
              <span className="font-bold text-[#08111F]">AI Analysis:</span> {cascadeSteps[demoStep]?.label} detected — {
                demoStep === 0 ? "monitoring precipitation levels..." :
                demoStep === 1 ? "drainage capacity being stressed..." :
                demoStep === 2 ? "road congestion building up..." :
                demoStep === 3 ? "emergency response times increasing..." :
                "hospital intake capacity reaching threshold..."
              }
            </p>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-12 px-6 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="text-center p-6 rounded-xl bg-[#F5F7FF]">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-2xl font-extrabold text-[#08111F]">{s.value}</div>
              <div className="text-sm text-[#3D4F6B]">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Problem */}
      <section className="py-20 px-6 max-w-5xl mx-auto text-center">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <h2 className="font-[var(--font-heading)] font-extrabold text-3xl md:text-4xl text-[#08111F] mb-4">The Problem</h2>
          <p className="text-lg text-[#3D4F6B] max-w-3xl mx-auto mb-8">
            Cities today <span className="font-bold text-red-500">react AFTER</span> disasters happen. Traffic alerts arrive too late. Flood warnings are delayed. Emergency vehicles get stuck. Hospitals get overloaded unexpectedly.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {["Weather apps show data, not predictions", "Traffic apps react, never anticipate", "No system connects rain → flood → traffic → emergency"].map((t, i) => (
              <div key={i} className="p-5 bg-red-50 border border-red-200 rounded-xl text-left">
                <span className="text-red-500 font-bold">❌</span>
                <p className="text-sm text-[#08111F] mt-1">{t}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Solution */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="font-[var(--font-heading)] font-extrabold text-3xl md:text-4xl text-[#08111F] mb-4">The Solution</h2>
            <p className="text-lg text-[#3D4F6B] max-w-3xl mx-auto mb-4">
              CityMind continuously monitors real-world conditions and predicts cascading urban risks <span className="font-bold text-green-600">BEFORE they happen</span>.
            </p>
            <p className="text-xl font-bold text-[#1A5CFF] mb-8">&quot;CityMind doesn&apos;t just show what is happening — it predicts what will happen next.&quot;</p>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <h2 className="font-[var(--font-heading)] font-extrabold text-3xl md:text-4xl text-center text-[#08111F] mb-12">Features</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass p-6 rounded-2xl hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-lg text-[#08111F] mb-1">{f.title}</h3>
              <p className="text-sm text-[#3D4F6B]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-gradient-to-r from-[#1A5CFF] to-[#6366F1] text-center text-white">
        <h2 className="font-[var(--font-heading)] font-extrabold text-3xl md:text-4xl mb-4">Ready to See Your City&apos;s Future?</h2>
        <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">Start analyzing any city in real-time with live weather, traffic, and AI-powered risk predictions.</p>
        <Link href="/dashboard" className="inline-block px-8 py-4 bg-white text-[#1A5CFF] font-bold rounded-xl hover:bg-gray-100 transition text-lg shadow-lg">
          🚀 Launch CityMind Dashboard
        </Link>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 bg-[#08111F] text-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <p className="font-extrabold text-lg">🌆 CityMind</p>
            <p className="text-sm text-gray-400 mt-1">AI-Powered Urban Intelligence Platform</p>
          </div>
          <div className="text-sm text-gray-400 flex flex-wrap gap-4">
            <span>APIs: Open-Meteo • Nominatim • Leaflet</span>
            <span>|</span>
            <span>Built for Hackathon 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
