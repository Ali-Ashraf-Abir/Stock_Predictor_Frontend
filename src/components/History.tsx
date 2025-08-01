"use client";

import React from "react";

interface HistoryEntry {
  date: string;
  close: number;
}

export default function History({ symbol = "AAPL" }: { symbol?: string }) {
  const [history, setHistory] = React.useState<HistoryEntry[] | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`http://localhost:8000/history?symbol=${symbol}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
          setHistory(null);
        } else {
          setHistory(data);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [symbol]);

  if (loading) return <p className="text-center p-4">Loading history...</p>;
  if (error) return <p className="text-center p-4 text-red-600">Error: {error}</p>;
  if (!history) return null;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <h1 className="text-2xl font-bold mb-4">Price History for {symbol.toUpperCase()}</h1>
      <table className="w-full border border-gray-300 rounded-md overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 border-b border-gray-300 text-left">Date</th>
            <th className="p-3 border-b border-gray-300 text-left">Close Price</th>
          </tr>
        </thead>
        <tbody>
          {history.map(({ date, close }) => (
            <tr key={date} className="hover:bg-gray-50">
              <td className="p-3 border-b border-gray-200">{date}</td>
              <td className="p-3 border-b border-gray-200">${close.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
