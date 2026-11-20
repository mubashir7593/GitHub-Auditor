
"use client";

import { useEffect, useState } from "react";
import { checkBackendHealth } from "@/lib/api";

export default function BackendStatus() {
  const [status, setStatus] = useState("Checking...");
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    async function checkConnection() {
      try {
        const data = await checkBackendHealth();

        setStatus("Connected");
        setMessage(data.message);
      } catch {
        setStatus("Disconnected");
        setMessage("Unable to connect to FastAPI backend.");
      }
    }

    checkConnection();
  }, []);

  const isConnected = status === "Connected";

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">
            Backend Connection
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {message}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            isConnected
              ? "bg-emerald-100 text-emerald-700"
              : status === "Disconnected"
                ? "bg-red-100 text-red-700"
                : "bg-amber-100 text-amber-700"
          }`}
        >
          {status}
        </span>
      </div>
    </div>
  );
}
