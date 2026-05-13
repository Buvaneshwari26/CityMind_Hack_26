"use client";
import type { CascadeRisks } from "@/lib/predictionEngine";
import { getRiskColor } from "@/lib/predictionEngine";

const STAGES = [
  { key: "flood" as const, emoji: "🌧️", label: "Rain/Flood" },
  { key: "drainage" as const, emoji: "🚰", label: "Drainage" },
  { key: "traffic" as const, emoji: "🚗", label: "Traffic" },
  { key: "ambulance" as const, emoji: "🚑", label: "Ambulance" },
  { key: "hospital" as const, emoji: "🏥", label: "Hospital" },
];

export default function CascadeViz({ risks, simMode }: { risks: CascadeRisks; simMode: boolean }) {
  return (
    <div className="glass rounded-xl px-4 py-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold text-[#08111F]">🔥 Cascade Failure Chain</span>
        {simMode && <span className="text-xs px-2 py-0.5 bg-red-500 text-white rounded-full animate-pulse font-bold">SIMULATION</span>}
      </div>
      <div className="flex items-center gap-1 overflow-x-auto">
        {STAGES.map((s, i) => {
          const val = risks[s.key];
          return (
            <div key={i} className="flex items-center">
              <div className="flex flex-col items-center min-w-[56px]">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all"
                  style={{ borderColor: getRiskColor(val), backgroundColor: getRiskColor(val) + "15" }}>
                  {s.emoji}
                </div>
                <span className="text-[10px] font-bold mt-0.5">{val}%</span>
                <span className="text-[9px] text-[#3D4F6B]">{s.label}</span>
              </div>
              {i < STAGES.length - 1 && (
                <span className="text-gray-400 text-sm mx-0.5">→</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
