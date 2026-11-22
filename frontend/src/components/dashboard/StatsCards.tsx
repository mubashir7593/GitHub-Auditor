
"use client";

import { useEffect, useState } from "react";
import {
  GitBranch,
  GitPullRequest,
  Bug,
  ShieldCheck,
} from "lucide-react";

import { authenticatedFetch } from "@/lib/api";

type Repository = {
  id: string;
};

type PullRequest = {
  id: string;
  state: string;
};

type RepositoriesResponse = {
  count?: number;
  repositories?: Repository[];
};

type PullRequestsResponse = {
  count?: number;
  pull_requests?: PullRequest[];
};

export default function StatsCards() {
  const [repositoriesCount, setRepositoriesCount] = useState<number | null>(
    null
  );

  const [pullRequestsCount, setPullRequestsCount] = useState<number | null>(
    null
  );

  const [openPullRequests, setOpenPullRequests] = useState<number | null>(
    null
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboardStats() {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        authenticatedFetch("/database/repositories").then(
          async (response) => {
            if (!response.ok) {
              throw new Error("Failed to load repositories.");
            }

            return (await response.json()) as RepositoriesResponse;
          }
        ),

        authenticatedFetch("/database/pull-requests").then(
          async (response) => {
            if (!response.ok) {
              throw new Error("Failed to load pull requests.");
            }

            return (await response.json()) as PullRequestsResponse;
          }
        ),
      ]);

      if (cancelled) return;

      const errors: string[] = [];

      const repositoriesResult = results[0];
      if (repositoriesResult.status === "fulfilled") {
        const data = repositoriesResult.value;

        setRepositoriesCount(
          typeof data.count === "number"
            ? data.count
            : data.repositories?.length ?? 0
        );
      } else {
        errors.push("Could not load repository statistics.");
      }

      const pullRequestsResult = results[1];
      if (pullRequestsResult.status === "fulfilled") {
        const data = pullRequestsResult.value;
        const pullRequests = data.pull_requests ?? [];

        setPullRequestsCount(
          typeof data.count === "number"
            ? data.count
            : pullRequests.length
        );

        setOpenPullRequests(
          pullRequests.filter((pr) => pr.state === "open").length
        );
      } else {
        errors.push("Could not load pull request statistics.");
      }

      setError(errors.join(" "));
      setLoading(false);
    }

    loadDashboardStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    {
      title: "Total Repositories",
      value:
        repositoriesCount === null
          ? "—"
          : repositoriesCount.toString(),
      change: "Saved repositories",
      icon: GitBranch,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pull Requests",
      value:
        pullRequestsCount === null
          ? "—"
          : pullRequestsCount.toString(),
      change:
        openPullRequests === null
          ? "Saved pull requests"
          : `${openPullRequests} currently open`,
      icon: GitPullRequest,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Issues Detected",
      value: "—",
      change: "Audit feature not available yet",
      icon: Bug,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Average Health Score",
      value: "—",
      change: "Health scoring not implemented yet",
      icon: ShieldCheck,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {loading ? "..." : stat.value}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {loading ? "Loading statistics..." : stat.change}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
