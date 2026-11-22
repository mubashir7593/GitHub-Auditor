
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { GitBranch, Loader2 } from "lucide-react";

import { authenticatedFetch } from "@/lib/api";

const pageInformation: Record<
  string,
  { title: string; description: string }
> = {
  "/dashboard": {
    title: "Dashboard",
    description: "Monitor your repository health and activity.",
  },
  "/repositories": {
    title: "Repositories",
    description: "Manage and analyze your GitHub repositories.",
  },
  "/pull-requests": {
    title: "Pull Requests",
    description: "Review pull requests from your connected accounts.",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your account and application preferences.",
  },
};

export default function Topbar() {
  const pathname = usePathname();

  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");

  const currentPage = pageInformation[pathname] ?? {
    title: "GitHub Auditor",
    description: "AI-powered repository analysis and monitoring.",
  };

  async function connectGitHub() {
    try {
      setConnecting(true);
      setError("");

      const response = await authenticatedFetch("/github/login");

      if (!response.ok) {
        throw new Error("Unable to start GitHub authorization.");
      }

      const data = await response.json();

      if (!data.authorization_url) {
        throw new Error("GitHub authorization URL was not returned.");
      }

      window.location.href = data.authorization_url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

      setConnecting(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <h2 className="truncate text-xl font-bold text-slate-900">
          {currentPage.title}
        </h2>

        <p className="mt-1 hidden text-sm text-slate-500 sm:block">
          {currentPage.description}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={connectGitHub}
          disabled={connecting}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
        >
          {connecting ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <GitBranch size={17} />
          )}

          <span className="hidden sm:inline">
            {connecting ? "Connecting..." : "Connect GitHub"}
          </span>

          <span className="sm:hidden">
            {connecting ? "..." : "Connect"}
          </span>
        </button>
      </div>

      {error && (
        <div className="absolute right-4 top-full mt-2 max-w-sm rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-md">
          {error}
        </div>
      )}
    </header>
  );
}
