
"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { authenticatedFetch } from "@/lib/api";

interface Repository {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  url: string;
  private: boolean;
  updated_at: string | null;
}

export default function RepositoriesPage() {
  const [token, setToken] = useState("");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  const [pullRequestLoading, setPullRequestLoading] = useState("");
  const [pullRequestMessages, setPullRequestMessages] = useState<
    Record<string, string>
  >({});

  async function fetchRepositories() {
    if (!token.trim()) {
      setError("Please enter your GitHub token.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        "/github/repositories",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: token,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to fetch repositories."
        );
      }

      setRepositories(data.repositories);
      setConnected(true);

      // Keep the token in page memory for fetching PRs.
      // It is not saved in browser storage or the database.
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

  async function fetchPullRequests(repo: Repository) {
    if (!token.trim()) {
      setPullRequestMessages((previous) => ({
        ...previous,
        [repo.full_name]: "Please enter your GitHub token first.",
      }));
      return;
    }

    setPullRequestLoading(repo.full_name);

    setPullRequestMessages((previous) => ({
      ...previous,
      [repo.full_name]: "",
    }));

    try {
      const [owner, repository] = repo.full_name.split("/");

      if (!owner || !repository) {
        throw new Error("Invalid repository name.");
      }

      const response = await authenticatedFetch(
        "/github/repository/pull-requests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: token,
            owner: owner,
            repository: repository,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to fetch pull requests."
        );
      }

      const count =
        data.count ??
        data.saved_count ??
        data.pull_requests?.length ??
        0;

      setPullRequestMessages((previous) => ({
        ...previous,
        [repo.full_name]: `${count} pull request(s) fetched and saved successfully.`,
      }));
    } catch (err) {
      setPullRequestMessages((previous) => ({
        ...previous,
        [repo.full_name]:
          err instanceof Error
            ? err.message
            : "Something went wrong.",
      }));
    } finally {
      setPullRequestLoading("");
    }
  }

  const totalStars = repositories.reduce(
    (total, repo) => total + repo.stars,
    0
  );

  const totalForks = repositories.reduce(
    (total, repo) => total + repo.forks,
    0
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64 min-h-screen">
        <Topbar />

        <div className="space-y-8 p-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Repositories
            </h1>
            <p className="mt-2 text-slate-500">
              Connect GitHub and manage your repositories.
            </p>
          </div>

          {/* GitHub Connection */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Connect GitHub
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter your GitHub Personal Access Token to fetch
              your repositories and their pull requests.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="password"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="Enter your GitHub token"
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={fetchRepositories}
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Fetching..." : "Fetch Repositories"}
              </button>
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {connected && (
              <p className="mt-3 text-sm font-medium text-emerald-600">
                ✓ GitHub repositories loaded successfully.
              </p>
            )}

            <p className="mt-3 text-xs text-slate-400">
              Your token stays in page memory only. It is not saved
              in browser storage or the database. Keep this page open
              while fetching pull requests.
            </p>
          </div>

          {/* Repository Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">
                Total Repositories
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {repositories.length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Total Stars</p>
              <h2 className="mt-2 text-3xl font-bold text-amber-600">
                {totalStars}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Total Forks</p>
              <h2 className="mt-2 text-3xl font-bold text-blue-600">
                {totalForks}
              </h2>
            </div>
          </div>

          {/* Repository List */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Connected Repositories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Fetch pull requests from individual repositories.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Repository</th>
                    <th className="px-6 py-4">Language</th>
                    <th className="px-6 py-4">Stars</th>
                    <th className="px-6 py-4">Forks</th>
                    <th className="px-6 py-4">Visibility</th>
                    <th className="px-6 py-4">Last Updated</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {repositories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        Connect your GitHub account to see repositories.
                      </td>
                    </tr>
                  ) : (
                    repositories.map((repo) => (
                      <tr
                        key={repo.full_name}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <a
                            href={repo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-blue-600 hover:underline"
                          >
                            {repo.name}
                          </a>

                          <p className="mt-1 text-xs text-slate-400">
                            {repo.description || "No description"}
                          </p>

                          {pullRequestMessages[repo.full_name] && (
                            <p className="mt-2 max-w-xs text-xs text-slate-600">
                              {pullRequestMessages[repo.full_name]}
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          {repo.language || "Not detected"}
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          ★ {repo.stars}
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          {repo.forks}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              repo.private
                                ? "bg-orange-100 text-orange-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {repo.private ? "Private" : "Public"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                          {repo.updated_at
                            ? new Date(
                                repo.updated_at
                              ).toLocaleDateString()
                            : "Unknown"}
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() => fetchPullRequests(repo)}
                            disabled={
                              pullRequestLoading !== "" ||
                              !token.trim()
                            }
                            className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {pullRequestLoading === repo.full_name
                              ? "Fetching..."
                              : "Fetch Pull Requests"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
