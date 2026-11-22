
"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { authenticatedFetch } from "@/lib/api";

type RepositoryInfo = {
  name: string;
  full_name: string;
};

type PullRequest = {
  id: string;
  github_pr_id: number;
  number: number;
  title: string;
  description: string | null;
  state: string;
  author: string | null;
  html_url: string;
  github_created_at: string | null;
  github_merged_at: string | null;
  repositories: RepositoryInfo | RepositoryInfo[] | null;
};

export default function PullRequestsPage() {
  const [pullRequests, setPullRequests] = useState<PullRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPullRequests() {
      try {
        setLoading(true);
        setError("");

        const response = await authenticatedFetch(
          "/database/pull-requests"
        );

        if (!response.ok) {
          throw new Error("Failed to load pull requests.");
        }

        const data = await response.json();

        setPullRequests(data.pull_requests ?? []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPullRequests();
  }, []);

  const openCount = pullRequests.filter(
    (pr) => pr.state === "open"
  ).length;

  const mergedCount = pullRequests.filter(
    (pr) => pr.state === "merged"
  ).length;

  const closedCount = pullRequests.filter(
    (pr) => pr.state === "closed"
  ).length;

  function getRepositoryName(pr: PullRequest) {
    if (!pr.repositories) return "Unknown repository";

    if (Array.isArray(pr.repositories)) {
      return pr.repositories[0]?.name ?? "Unknown repository";
    }

    return pr.repositories.name;
  }

  function formatDate(date: string | null) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function getStatusStyle(status: string) {
    switch (status) {
      case "merged":
        return "bg-purple-100 text-purple-700";

      case "closed":
        return "bg-red-100 text-red-700";

      default:
        return "bg-orange-100 text-orange-700";
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64 min-h-screen">
        <Topbar />

        <div className="space-y-8 p-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Pull Requests
            </h1>

            <p className="mt-2 text-slate-500">
              View and manage pull requests from your connected
              GitHub repositories.
            </p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Total Pull Requests
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "..." : pullRequests.length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Open Pull Requests
              </p>

              <h2 className="mt-2 text-3xl font-bold text-orange-600">
                {loading ? "..." : openCount}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Merged Pull Requests
              </p>

              <h2 className="mt-2 text-3xl font-bold text-purple-600">
                {loading ? "..." : mergedCount}
              </h2>
            </div>
          </div>

          {/* Pull Request Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Recent Pull Requests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Pull requests saved from your GitHub repositories.
              </p>
            </div>

            {loading ? (
              <div className="p-10 text-center text-slate-500">
                Loading pull requests...
              </div>
            ) : error ? (
              <div className="p-10 text-center text-red-600">
                {error}
              </div>
            ) : pullRequests.length === 0 ? (
              <div className="p-10 text-center">
                <h3 className="font-semibold text-slate-800">
                  No Pull Requests Found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Fetch pull requests from your GitHub repositories
                  to see them here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Pull Request</th>
                      <th className="px-6 py-4">Repository</th>
                      <th className="px-6 py-4">Author</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">AI Issues</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {pullRequests.map((pr) => (
                      <tr
                        key={pr.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <a
                            href={pr.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-blue-600 hover:underline"
                          >
                            #{pr.number}
                          </a>

                          <p className="mt-1 font-medium text-slate-800">
                            {pr.title}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                          {getRepositoryName(pr)}
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          {pr.author ?? "Unknown"}
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                          {formatDate(pr.github_created_at)}
                        </td>

                        <td className="px-6 py-5 font-semibold text-slate-500">
                          —
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(pr.state)}`}
                          >
                            {pr.state}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Additional status information */}
          {!loading && !error && pullRequests.length > 0 && (
            <p className="text-sm text-slate-500">
              {closedCount} closed pull requests.
              AI issue counts will be available after AI review
              integration.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
