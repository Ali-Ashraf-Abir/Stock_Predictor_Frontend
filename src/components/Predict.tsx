"use client";

import React from "react";

interface PredictionEntry {
  date: string;
  predicted_close: number;
}

interface PredictResponse {
  symbol: string;
  last_date: string;
  predictions: PredictionEntry[];
}

export default function Predict({
  symbol = "AAPL",
  days = 7,
}: {
  symbol?: string;
  days?: number;
}) {
  const [data, setData] = React.useState<PredictResponse | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`http://localhost:8000/predict?symbol=${symbol}&days=${days}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.error) {
          setError(resData.error);
          setData(null);
        } else {
          setData(resData);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [symbol, days]);

  if (loading) return <p className="text-center p-4">Loading predictions...</p>;
  if (error) return <p className="text-center p-4 text-red-600">Error: {error}</p>;
  if (!data) return null;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <h1 className="text-2xl font-bold mb-4">
        Predictions for {data.symbol} (Last Data: {data.last_date})
      </h1>

      <table className="w-full border border-gray-300 rounded-md overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 border-b border-gray-300 text-left">Date</th>
            <th className="p-3 border-b border-gray-300 text-left">Predicted Close</th>
          </tr>
        </thead>
        <tbody>
          {data.predictions.map(({ date, predicted_close }) => (
            <tr key={date} className="hover:bg-gray-50">
              <td className="p-3 border-b border-gray-200">{date}</td>
              <td className="p-3 border-b border-gray-200">${predicted_close.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
