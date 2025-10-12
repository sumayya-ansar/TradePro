"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  ChartOptions,
  ChartData,
} from "chart.js";
import { Line } from "react-chartjs-2";
import "chartjs-adapter-date-fns";
import { useDarkMode } from "@/context/DarkModeContext";


ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

type Asset = {
  id: string;
  name: string;
  color: string;
};

type SeriesPoint = { t: number; y: number };

function generateSeries(seedValue: number, points = 30): SeriesPoint[] {
  const now = Date.now();
  const series: SeriesPoint[] = [];
  for (let i = points - 1; i >= 0; i--) {
    const t = now - i * 60_000; 
    const y = seedValue + (Math.random() - 0.5) * seedValue * 0.01; 
    series.push({ t, y: Number(y.toFixed(2)) });
  }
  return series;
}


function normalizeSeries(series: SeriesPoint[]): SeriesPoint[] {
  const base = series[0]?.y || 1;
  return series.map((p) => ({ t: p.t, y: ((p.y - base) / base) * 100 }));
}


const DEFAULT_ASSETS: Asset[] = [
  { id: "NIFTY50", name: "NIFTY 50", color: "#3B82F6" },
  { id: "BANKNIFTY", name: "Bank Nifty", color: "#F97316" },
  { id: "SENSEX", name: "Sensex", color: "#10B981" },
  { id: "Reliance", name: "Reliance Industries", color: "#EC4899" },
  { id: "TCS", name: "TCS", color: "#F59E0B" },
  { id: "HDFC", name: "HDFC Bank", color: "#8B5CF6" },
  { id: "Infosys", name: "Infosys", color: "#06B6D4" },
  { id: "ICICI", name: "ICICI Bank", color: "#84CC16" },
];


const SEEDS: Record<string, number> = {
  NIFTY50: 18256.85,
  BANKNIFTY: 50256.85,
  SENSEX: 30256.85,
  Reliance: 1523456.78,
  TCS: 146.4,
  HDFC: 275.4,
  Infosys: 7632.1,
  ICICI: 5410.98,
};

export default function MultiAssetChart() {
    const { darkMode } = useDarkMode();
  const [assets] = useState<Asset[]>(DEFAULT_ASSETS);
  const [selected, setSelected] = useState<string[]>(["NIFTY50", "SENSEX"]);
  const [mode, setMode] = useState<"raw" | "percent">("percent");
  const [seriesMap, setSeriesMap] = useState<Record<string, SeriesPoint[]>>({});

  
  useEffect(() => {
    const map: Record<string, SeriesPoint[]> = {};
    assets.forEach((a) => {
      map[a.id] = generateSeries(SEEDS[a.id] ?? 100);
    });
    setSeriesMap(map);
  }, [assets]);

  
  const toggleAsset = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  
  const chartData: ChartData<"line"> = useMemo(() => {
    return {
      datasets: selected
        .map((id) => {
          const asset = assets.find((a) => a.id === id);
          if (!asset) return null;

          const raw = seriesMap[id] ?? [];
          const dataPoints = mode === "raw" ? raw : normalizeSeries(raw);

          return {
            label: `${asset.name} ${mode === "percent" ? "(%)" : ""}`,
            data: dataPoints.map((p) => ({ x: p.t, y: p.y })),
            borderColor: asset.color,
            backgroundColor: asset.color + "33",
            tension: 0.2,
            pointRadius: 0,
          };
        })
        .filter(Boolean) as any[],
    };
  }, [selected, mode, seriesMap, assets]);

  
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      x: {
        type: "time",
        time: {
          unit: "minute",
          tooltipFormat: "PPpp",
          displayFormats: { minute: "HH:mm" },
        },
        ticks: { color: "#cbd5e1" },
        grid: { color: "#334155" },
      },
      y: {
        ticks: {
          color: "#cbd5e1",
          callback: (val) =>
            mode === "percent" ? `${val}%` : val.toString(),
        },
        grid: { color: "#334155" },
      },
    },
  };

  return (
    <div className={`${darkMode?"bg-gray-900":"bg-white"} p-4 rounded-lg`}>
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
    
        <div className="flex items-center space-x-3">
          <div className={`${darkMode?"text-gray-300":"text-black"} font-semibold`}>Assets</div>
          <div className="flex flex-wrap gap-2">
            {assets.map((a) => (
              <label
                key={a.id}
                className={`flex items-center space-x-2 ${darkMode?"bg-gray-800 ":"bg-gray-200"}  px-3 py-1 rounded`}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(a.id)}
                  onChange={() => toggleAsset(a.id)}
                  className="accent-blue-500"
                />
                <span className={`text-sm ${darkMode?"text-gray-200":"text-black"}`}>{a.id}</span>
              </label>
            ))}
          </div>
        </div>

      
        <div className="flex items-center space-x-3">
          <div className={`${darkMode?"text-gray-300":"text-black" }text-sm font-bold`}>View</div>
          <button
            onClick={() => setMode("percent")}
            className={`px-3 py-1 rounded text-white ${
              mode === "percent" ? "bg-blue-600" : "bg-gray-800"
            } `}
          >
            Percent (%)
          </button>
          <button
            onClick={() => setMode("raw")}
            className={`px-3 py-1 rounded text-white ${
              mode === "raw" ? "bg-blue-600" : "bg-gray-800"
            }`}
          >
            Raw Values
          </button>
        </div>
      </div>

      
      <div className="h-80 mt-4 bg-gray-800 p-3 rounded">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
