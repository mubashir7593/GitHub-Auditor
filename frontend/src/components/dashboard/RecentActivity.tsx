
"use client";

import { useEffect, useState } from "react";
import { GitPullRequest, ExternalLink } from "lucide-react";

import { authenticatedFetch } from "@/lib/api";

type PullRequest = {
  id: string;
  title: string;
  state: string;
  author?: string;
  html_url?: string;
  github_created_at?: string;
  github_updated_at?: string;
  repositories?: {
    name?: string;
    full_name?: string;
  };
};

type PullRequestsResponse = {
  count?: number;
  pull_requests?: PullRequest[];
};

function formatTime(dateString?: string) {
  if (!dateString) return "Date unavailable";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusStyle(state: string) {
  switch (state.toLowerCase()) {
    case "open":
      return "bg-blue-100 text-blue-700";

    case "merged":
      return "bg-purple-100 text-purple-700";

    case "closed":
      return "bg-slate-100 text-slate-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function RecentActivity() {
  const [pullRequests, setPullRequests] = useState<PullRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadRecentActivity() {
      try {
        setLoading(true);
        setError("");

        const response = await authenticatedFetch(
          "/database/pull-requests"
        );

        if (!response.ok) {
          throw new Error("Failed to load recent pull requests.");
        }

        const data =
          (await response.json()) as PullRequestsResponse;

        const sortedPullRequests = [
          ...(data.pull_requests ?? []),
        ].sort((a, b) => {
          const dateA = new Date(
            a.github_created_at ?? a.github_updated_at ?? 0
          ).getTime();

          const dateB = new Date(
            b.github_created_at ?? b.github_updated_at ?? 0
          ).getTime();

          return dateB - dateA;
        });

        if (!cancelled) {
          setPullRequests(sortedPullRequests.slice(0, 5));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRecentActivity();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">
          Recent Activity
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Latest activity from your GitHub pull requests
        </p>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">
          Loading recent activity...
        </div>
      ) : error ? (
        <div className="py-10 text-center text-sm text-red-600">
          {error}
        </div>
      ) : pullRequests.length === 0 ? (
        <div className="py-10 text-center">
          <GitPullRequest
            size={30}
            className="mx-auto text-slate-400"
          />

          <p className="mt-3 font-medium text-slate-700">
            No pull requests found
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Fetch pull requests from your repositories to see activity.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {pullRequests.map((pr) => (
            <div
              key={pr.id}
              className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-800">
                  {pr.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {pr.repositories?.full_name ||
                    pr.repositories?.name ||
                    "Repository"}{" "}
                  · {pr.author || "Unknown author"}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Created: {formatTime(pr.github_created_at)}
                </p>

                {pr.html_url && (
                  <a
                    href={pr.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                  >
                    View on GitHub
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>

              <span
                className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                  pr.state
                )}`}
              >
                {pr.state}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
