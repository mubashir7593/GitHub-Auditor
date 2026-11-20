
"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default function SettingsPage() {
  const [aiProvider, setAiProvider] = useState("Gemini");
  const [autoAudit, setAutoAudit] = useState(true);
  const [securityAnalysis, setSecurityAnalysis] = useState(true);
  const [qualityAnalysis, setQualityAnalysis] = useState(true);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64 min-h-screen">
        <Topbar />

        <div className="space-y-8 p-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Settings
            </h1>
            <p className="mt-2 text-slate-500">
              Configure your GitHub Auditor application.
            </p>
          </div>

          {/* GitHub Connection */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              GitHub Integration
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Connect your GitHub account to analyze repositories.
            </p>

            <div className="mt-5 flex flex-col justify-between gap-4 rounded-lg bg-slate-50 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-slate-800">
                  GitHub Account
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  No GitHub account connected yet.
                </p>
              </div>

              <button
                disabled
                className="cursor-not-allowed rounded-lg bg-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Connect GitHub (Coming Soon)
              </button>
            </div>
          </section>

          {/* AI Provider */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              AI Configuration
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose the AI provider for code analysis.
            </p>

            <div className="mt-5 max-w-md">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                AI Provider
              </label>

              <select
                value={aiProvider}
                onChange={(event) => setAiProvider(event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Gemini">Google Gemini</option>
                <option value="Groq">Groq</option>
              </select>

              <p className="mt-2 text-xs text-slate-500">
                Selected provider: {aiProvider}
              </p>
            </div>
          </section>

          {/* Audit Preferences */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Audit Preferences
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Customize the code analysis behavior.
            </p>

            <div className="mt-6 space-y-6">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-800">
                    Automatic Repository Audit
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Enable automatic audits when repositories are submitted.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={autoAudit}
                  onChange={(event) => setAutoAudit(event.target.checked)}
                  className="h-5 w-5 accent-blue-600"
                />
              </label>

              <div className="border-t border-slate-100" />

              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-800">
                    Security Analysis
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Analyze potential security vulnerabilities.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={securityAnalysis}
                  onChange={(event) =>
                    setSecurityAnalysis(event.target.checked)
                  }
                  className="h-5 w-5 accent-blue-600"
                />
              </label>

              <div className="border-t border-slate-100" />

              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-800">
                    Code Quality Analysis
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Analyze code structure and maintainability.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={qualityAnalysis}
                  onChange={(event) =>
                    setQualityAnalysis(event.target.checked)
                  }
                  className="h-5 w-5 accent-blue-600"
                />
              </label>
            </div>
          </section>

          {/* Application Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Application Information
            </h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Application</span>
                <span className="font-medium text-slate-800">
                  GitHub Auditor
                </span>
              </div>

              <div className="flex justify-between border-b border-slate-100 pb-3">
                <span className="text-slate-500">Version</span>
                <span className="font-medium text-slate-800">1.0.0</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">AI Engine</span>
                <span className="font-medium text-blue-600">
                  Configuration Pending
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
