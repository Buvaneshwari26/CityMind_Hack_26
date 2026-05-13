"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import type { CascadeRisks } from "@/lib/predictionEngine";
import { getRiskColor } from "@/lib/predictionEngine";

interface Props {
  lat: number;
  lon: number;
  risks: CascadeRisks | null;
  onClickLocation: (lat: number, lon: number) => void;
}

export default function MapView({ lat, lon, risks, onClickLocation }: Props) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.setView([lat, lon], 12);
      // Clear old layers
      mapRef.current.eachLayer((layer: L.Layer) => {
        if (layer instanceof L.Marker || layer instanceof L.Circle) {
          mapRef.current!.removeLayer(layer);
        }
      });
    } else {
      mapRef.current = L.map(containerRef.current).setView([lat, lon], 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapRef.current);
      mapRef.current.on("click", (e: L.LeafletMouseEvent) => {
        onClickLocation(e.latlng.lat, e.latlng.lng);
      });
    }

    // Add risk visualization
    if (risks) {
      const overall = risks.overall;
      const color = getRiskColor(overall);
      // Risk marker
      const icon = L.divIcon({
        html: `<div style="background:${color};color:#fff;padding:4px 10px;border-radius:8px;font-weight:800;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.2);white-space:nowrap">${overall} — ${risks.label}</div>`,
        className: "",
        iconSize: [100, 30],
        iconAnchor: [50, 15],
      });
      L.marker([lat, lon], { icon }).addTo(mapRef.current);
      // Flood zone
      if (risks.flood > 10) {
        L.circle([lat, lon], { radius: 4000, color: "#EF4444", fillColor: "#EF444440", fillOpacity: 0.15, weight: 1 }).addTo(mapRef.current).bindPopup(`Flood Risk: ${risks.flood}%`);
      }
      // Traffic zone
      if (risks.traffic > 10) {
        L.circle([lat, lon], { radius: 2500, color: "#F59E0B", fillColor: "#F59E0B40", fillOpacity: 0.15, weight: 1 }).addTo(mapRef.current).bindPopup(`Traffic: ${risks.traffic}%`);
      }
      // Safe core
      L.circle([lat, lon], { radius: 1200, color: "#10B981", fillColor: "#10B98140", fillOpacity: 0.15, weight: 1 }).addTo(mapRef.current).bindPopup("Central Zone");
    }

    return () => {};
  }, [lat, lon, risks, onClickLocation]);

  return <div ref={containerRef} className="w-full h-full" style={{ minHeight: "400px" }} />;
}
