"use client";

import React, { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

type HistoryEntry = { date: string; close: number };
type PredictionEntry = { date: string; predicted_close: number };

export default function Home() {
  const [symbol, setSymbol] = useState("AAPL");
  const [view, setView] = useState<"history" | "predict">("history");
  const [historyData, setHistoryData] = useState<HistoryEntry[]>([]);
  const [predictData, setPredictData] = useState<PredictionEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  type SymbolInfo = { symbol: string; name: string; security: string; market: string };

  const [symbolsList, setSymbolsList] = useState<SymbolInfo[]>([]);
  const [suggestions, setSuggestions] = useState<SymbolInfo[]>([]);

  // Fetch available symbols once
  useEffect(() => {
    const fetchSymbols = async () => {
      const res = await fetch("http://localhost:8000/symbols");
      const data = await res.json();
      setSymbolsList(data);
    };
    fetchSymbols();
  }, []);

  // Filter suggestions
  useEffect(() => {
    if (symbol.length > 0) {
      const filtered = symbolsList.filter((s) =>
        s.symbol.toLowerCase().startsWith(symbol.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 10)); // Limit to 10 suggestions
    } else {
      setSuggestions([]);
    }
  }, [symbol, symbolsList]);


  const fetchData = async () => {
    if (!symbol) return;
    setLoading(true);
    setError(null);

    try {
      if (view === "history") {
        const res = await fetch(`http://localhost:8000/history?symbol=${symbol}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setHistoryData(data);
      } else {
        const res = await fetch(`http://localhost:8000/predict?symbol=${symbol}&days=7`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setPredictData(data.predictions);
      }
    } catch (e: any) {
      setError(e.message || "Unknown error");
      setHistoryData([]);
      setPredictData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [symbol, view]);

  // Chart data for history
  const historyChartData = {
    labels: historyData.map((d) => d.date),
    datasets: [
      {
        label: "Close Price",
        data: historyData.map((d) => d.close),
        borderColor: "rgb(34, 197, 94)", // Tailwind green-500
        backgroundColor: "rgba(34, 197, 94, 0.5)",
        fill: true,
      },
    ],
  };

  // Chart data for prediction
  const predictChartData = {
    labels: predictData.map((d) => d.date),
    datasets: [
      {
        label: "Predicted Close",
        data: predictData.map((d) => d.predicted_close),
        borderColor: "rgb(59, 130, 246)", // Tailwind blue-500
        backgroundColor: "rgba(59, 130, 246, 0.5)",
        fill: true,
      },
    ],
  };

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Stock Price Predictor</h1>

      <div className="flex justify-center gap-4 mb-6">
        <div className="relative w-full max-w-md mx-auto mb-6">
          <input
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            placeholder="Search stock symbol (e.g. AAPL)"
            className="border border-gray-300 rounded px-3 py-2 w-full text-black"
          />
          {suggestions.length > 0 && (
            <ul className="absolute z-10 bg-white border rounded shadow-lg mt-1 w-full max-h-60 overflow-y-auto text-black">
              {suggestions.map((s, idx) => (
                <li
                  key={idx}
                  onClick={() => {
                    setSymbol(s.symbol);
                    setSuggestions([]);
                  }}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  <strong>{s.symbol}</strong> — {s.name}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          className={`px-4 py-2 rounded ${view === "history" ? "bg-green-500 text-white" : "bg-gray-200"
            }`}
          onClick={() => setView("history")}
        >
          History
        </button>
        <button
          className={`px-4 py-2 rounded ${view === "predict" ? "bg-blue-500 text-white" : "bg-yellow-600"
            }`}
          onClick={() => setView("predict")}
        >
          Predict
        </button>
      </div>

      {loading && <p className="text-center text-gray-600">Loading...</p>}
      {error && <p className="text-center text-red-600">{error}</p>}

      {!loading && !error && view === "history" && historyData.length > 0 && (
        <Line options={{ responsive: true, plugins: { legend: { position: "top" } } }} data={historyChartData} />
      )}

      {!loading && !error && view === "predict" && predictData.length > 0 && (
        <Line options={{ responsive: true, plugins: { legend: { position: "top" } } }} data={predictChartData} />
      )}
    </main>
  );
}
