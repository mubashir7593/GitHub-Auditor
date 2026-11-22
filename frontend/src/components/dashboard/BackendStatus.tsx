
"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Server } from "lucide-react";

import { checkBackendHealth } from "@/lib/api";

export default function BackendStatus() {
  const [status, setStatus] = useState<
    "Checking..." | "Connected" | "Disconnected"
  >("Checking...");

  const [message, setMessage] = useState(
    "Connecting to backend..."
  );

  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState("");

  const checkConnection = useCallback(async () => {
    try {
      setChecking(true);
      setStatus("Checking...");
      setMessage("Connecting to FastAPI backend...");

      const data = await checkBackendHealth();

      setStatus("Connected");
      setMessage(data.message || "FastAPI backend is responding.");
    } catch {
      setStatus("Disconnected");
      setMessage("Unable to connect to FastAPI backend.");
    } finally {
      setChecking(false);
      setLastChecked(new Date().toLocaleTimeString());
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const isConnected = status === "Connected";

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <Server size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Backend Connection
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {message}
            </p>

            {lastChecked && (
              <p className="mt-1 text-xs text-slate-400">
                Last checked: {lastChecked}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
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

          <button
            onClick={checkConnection}
            disabled={checking}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={checking ? "animate-spin" : ""}
            />

            {checking ? "Checking..." : "Retry"}
          </button>
        </div>
      </div>
    </div>
  );
}
