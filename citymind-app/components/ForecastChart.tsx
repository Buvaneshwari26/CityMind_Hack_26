"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { WeatherData } from "@/lib/weatherService";

export default function ForecastChart({ weather }: { weather: WeatherData }) {
  const data = weather.hourlyTimes.map((t, i) => ({
    time: new Date(t).getHours() + ":00",
    precip: weather.hourlyPrecip[i] ?? 0,
    temp: weather.hourlyTemp[i] ?? 0,
  }));

  function getColor(val: number) {
    if (val >= 7.5) return "#EF4444";
    if (val >= 2.5) return "#F59E0B";
    return "#1A5CFF";
  }

  return (
    <div className="h-32">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="time" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} width={30} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Bar dataKey="precip" name="Precip (mm)" radius={[4,4,0,0]}>
            {data.map((d, i) => <Cell key={i} fill={getColor(d.precip)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
