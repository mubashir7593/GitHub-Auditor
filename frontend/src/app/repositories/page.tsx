
"use client";

import { useEffect, useState } from "react";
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

interface GitHubConnection {
  id: string;
  github_user_id: number;
  github_username: string;
  created_at: string;
  updated_at: string;
}

interface AuditFinding {
  rule_id: string;
  title: string;
  severity: string;
  description: string;
  recommendation: string;
  file_path: string;
  line_number: number;
  code_snippet: string;
}

interface AuditResult {
  success: boolean;
  message: string;
  repository: string;
  total_files_collected: number;
  skipped_files: number;
  total_findings: number;
  severity_counts: Record<string, number>;
  findings: AuditFinding[];
}

export default function RepositoriesPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [githubConnections, setGithubConnections] = useState<GitHubConnection[]>([]);
  const [selectedConnectionId, setSelectedConnectionId] = useState("");

  const [loading, setLoading] = useState(false);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  const [connectionTest, setConnectionTest] = useState("");
  const [testingConnections, setTestingConnections] = useState(false);

  const [pullRequestLoading, setPullRequestLoading] = useState("");
  const [pullRequestMessages, setPullRequestMessages] = useState<Record<string, string>>({});

  const [collectionLoading, setCollectionLoading] = useState("");
  const [collectionMessages, setCollectionMessages] = useState<Record<string, string>>({});

  // Repository chunking state
  const [chunkLoading, setChunkLoading] = useState("");
  const [chunkMessages, setChunkMessages] = useState<Record<string, string>>({});

  // Repository security audit state
  const [auditLoading, setAuditLoading] = useState("");
  const [auditMessages, setAuditMessages] = useState<Record<string, string>>({});
  const [auditResults, setAuditResults] = useState<Record<string, AuditResult>>({});

  // Load all connected GitHub accounts
  async function fetchGitHubConnections(): Promise<GitHubConnection[]> {
    setConnectionsLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch("/github/connections");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load GitHub accounts.");
      }

      const connections: GitHubConnection[] = data.connections || [];
      setGithubConnections(connections);

      return connections;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load GitHub accounts.");
      return [];
    } finally {
      setConnectionsLoading(false);
    }
  }

  // Test GitHub connections
  async function testGitHubConnections() {
    setTestingConnections(true);
    setConnectionTest("");

    try {
      const response = await authenticatedFetch("/github/connections");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to fetch GitHub connections.");
      }

      const connections: GitHubConnection[] = data.connections || [];
      const usernames = connections.map((account) => account.github_username).join(", ");

      setConnectionTest(
        `Success! ${data.total_connections} GitHub account(s) connected: ${usernames || "None"}`
      );

      setGithubConnections(connections);

      if (
        connections.length > 0 &&
        !connections.some((account) => account.id === selectedConnectionId)
      ) {
        setSelectedConnectionId(connections[0].id);
        await fetchRepositories(connections[0].id);
      }
    } catch (err) {
      setConnectionTest(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setTestingConnections(false);
    }
  }

  // Start GitHub OAuth login
  async function connectGitHub() {
    setOauthLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch("/github/login", {
        method: "GET",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to connect GitHub.");
      }

      if (!data.authorization_url) {
        throw new Error("GitHub authorization URL was not returned.");
      }

      window.location.href = data.authorization_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setOauthLoading(false);
    }
  }

  // Fetch repositories for a selected GitHub account
  async function fetchRepositories(connectionId: string = selectedConnectionId) {
    if (!connectionId) {
      setRepositories([]);
      setConnected(false);
      return;
    }

    setLoading(true);
    setError("");
    setConnected(false);
    setRepositories([]);

    try {
      const response = await authenticatedFetch("/github/repositories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          connection_id: connectionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to fetch repositories.");
      }

      setRepositories(data.repositories || []);
      setConnected(true);
    } catch (err) {
      setConnected(false);
      setRepositories([]);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Handle account selection
  async function handleAccountChange(connectionId: string) {
    setSelectedConnectionId(connectionId);

    setPullRequestMessages({});
    setCollectionMessages({});
    setChunkMessages({});
    setAuditMessages({});
    setAuditResults({});

    await fetchRepositories(connectionId);
  }

  // Load accounts and repositories when the page opens
  useEffect(() => {
    async function initializePage() {
      const params = new URLSearchParams(window.location.search);
      const githubStatus = params.get("github");

      if (githubStatus === "error") {
        setError("GitHub authentication failed. Please try again.");
      } else if (githubStatus === "invalid_state") {
        setError("GitHub authentication expired or was invalid. Please reconnect.");
      }

      const connections = await fetchGitHubConnections();

      if (connections.length > 0) {
        const selectedId = connections[0].id;
        setSelectedConnectionId(selectedId);
        await fetchRepositories(selectedId);
      }
    }

    initializePage();
  }, []);

  // Fetch and save pull requests
  async function fetchPullRequests(repo: Repository) {
    if (!selectedConnectionId) {
      setError("Please select a GitHub account first.");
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

      const response = await authenticatedFetch("/github/repository/pull-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner,
          repository,
          connection_id: selectedConnectionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to fetch pull requests.");
      }

      const count = data.saved_pull_requests ?? data.pull_requests?.length ?? 0;

      setPullRequestMessages((previous) => ({
        ...previous,
        [repo.full_name]: `${count} pull request(s) fetched and saved successfully.`,
      }));
    } catch (err) {
      setPullRequestMessages((previous) => ({
        ...previous,
        [repo.full_name]: err instanceof Error ? err.message : "Something went wrong.",
      }));
    } finally {
      setPullRequestLoading("");
    }
  }

  // Collect repository source code
  async function collectRepositoryCode(repo: Repository) {
    if (!selectedConnectionId) {
      setError("Please select a GitHub account first.");
      return;
    }

    setCollectionLoading(repo.full_name);

    setCollectionMessages((previous) => ({
      ...previous,
      [repo.full_name]: "",
    }));

    try {
      const [owner, repository] = repo.full_name.split("/");

      if (!owner || !repository) {
        throw new Error("Invalid repository name.");
      }

      const response = await authenticatedFetch("/github/repository/collect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner,
          repository,
          connection_id: selectedConnectionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to collect repository code.");
      }

      const collection = data.collection;

      setCollectionMessages((previous) => ({
        ...previous,
        [repo.full_name]:
          `${collection.total_files} source files collected successfully. ` +
          `${collection.skipped_files} files skipped.`,
      }));
    } catch (err) {
      setCollectionMessages((previous) => ({
        ...previous,
        [repo.full_name]: err instanceof Error ? err.message : "Something went wrong.",
      }));
    } finally {
      setCollectionLoading("");
    }
  }

  // Create code chunks from repository source code
  async function chunkRepositoryCode(repo: Repository) {
    if (!selectedConnectionId) {
      setError("Please select a GitHub account first.");
      return;
    }

    setChunkLoading(repo.full_name);

    setChunkMessages((previous) => ({
      ...previous,
      [repo.full_name]: "",
    }));

    try {
      const [owner, repository] = repo.full_name.split("/");

      if (!owner || !repository) {
        throw new Error("Invalid repository name.");
      }

      const response = await authenticatedFetch("/github/repository/chunk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner,
          repository,
          connection_id: selectedConnectionId,
          chunk_size: 100,
          overlap: 20,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to chunk repository code.");
      }

      setChunkMessages((previous) => ({
        ...previous,
        [repo.full_name]:
          `${data.total_chunks} code chunks created successfully from ` +
          `${data.total_collected_files} source files.`,
      }));
    } catch (err) {
      setChunkMessages((previous) => ({
        ...previous,
        [repo.full_name]: err instanceof Error ? err.message : "Something went wrong.",
      }));
    } finally {
      setChunkLoading("");
    }
  }

  // Run security audit on a repository
  async function runRepositoryAudit(repo: Repository) {
    if (!selectedConnectionId) {
      setError("Please select a GitHub account first.");
      return;
    }

    setAuditLoading(repo.full_name);

    setAuditMessages((previous) => ({
      ...previous,
      [repo.full_name]: "",
    }));

    setAuditResults((previous) => {
      const updated = { ...previous };
      delete updated[repo.full_name];
      return updated;
    });

    try {
      const [owner, repository] = repo.full_name.split("/");

      if (!owner || !repository) {
        throw new Error("Invalid repository name.");
      }

      const response = await authenticatedFetch("/audit/repository", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner,
          repository,
          connection_id: selectedConnectionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to run repository security audit.");
      }

      setAuditResults((previous) => ({
        ...previous,
        [repo.full_name]: data as AuditResult,
      }));

      setAuditMessages((previous) => ({
        ...previous,
        [repo.full_name]: "Security audit completed successfully.",
      }));
    } catch (err) {
      setAuditMessages((previous) => ({
        ...previous,
        [repo.full_name]:
          err instanceof Error ? err.message : "Security audit failed.",
      }));
    } finally {
      setAuditLoading("");
    }
  }

  // Repository statistics
  const totalStars = repositories.reduce((total, repo) => total + repo.stars, 0);
  const totalForks = repositories.reduce((total, repo) => total + repo.forks, 0);

  const selectedAccount = githubConnections.find(
    (account) => account.id === selectedConnectionId
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <Sidebar />

      <main className="ml-0 min-h-screen min-w-0 md:ml-64">
        <Topbar />

        <div className="min-w-0 space-y-6 p-4 sm:space-y-8 sm:p-6 lg:p-8">
          {/* Page Heading */}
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
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  GitHub Connections
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage and select your connected GitHub accounts.
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${
                  connected
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {connected ? "Connected" : "Not verified"}
              </span>
            </div>

            {/* Account Selector */}
            <div className="mt-6">
              <label
                htmlFor="github-account"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Select GitHub Account
              </label>

              <select
                id="github-account"
                value={selectedConnectionId}
                onChange={(event) => handleAccountChange(event.target.value)}
                disabled={connectionsLoading || githubConnections.length === 0}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {connectionsLoading
                    ? "Loading accounts..."
                    : githubConnections.length === 0
                    ? "No GitHub accounts connected"
                    : "Select an account"}
                </option>

                {githubConnections.map((account) => (
                  <option key={account.id} value={account.id}>
                    @{account.github_username}
                  </option>
                ))}
              </select>

              {selectedAccount && (
                <p className="mt-2 text-xs text-slate-500">
                  Currently selected: @{selectedAccount.github_username}
                </p>
              )}
            </div>

            {/* Connection Buttons */}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={connectGitHub}
                disabled={oauthLoading}
                className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {oauthLoading ? "Connecting..." : "Connect Another GitHub Account"}
              </button>

              <button
                onClick={() => fetchRepositories()}
                disabled={loading || !selectedConnectionId}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Fetching..." : "Refresh Repositories"}
              </button>

              <button
                onClick={testGitHubConnections}
                disabled={testingConnections}
                className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {testingConnections ? "Testing..." : "Test GitHub Connections"}
              </button>
            </div>

            {connectionTest && (
              <p className="mt-4 text-sm font-medium text-blue-700">
                {connectionTest}
              </p>
            )}

            {error && (
              <p className="mt-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {connected && selectedAccount && (
              <p className="mt-4 text-sm font-medium text-emerald-600">
                ✓ Connected to @{selectedAccount.github_username}.
                Repositories loaded successfully.
              </p>
            )}
          </div>

          {/* Repository Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Total Repositories</p>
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
                Fetch pull requests, collect source code, create code chunks,
                and run security audits on individual repositories.
              </p>
            </div>

            <div className="w-full max-w-full overflow-x-auto">
  <table className="w-full min-w-[900px] text-left text-sm">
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
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                        {loading
                          ? "Loading your GitHub repositories..."
                          : "No repositories found for this account."}
                      </td>
                    </tr>
                  ) : (
                    repositories.map((repo) => {
                      const audit = auditResults[repo.full_name];

                      return (
                        <tr
                          key={repo.full_name}
                          className="transition hover:bg-slate-50"
                        >
                          {/* Repository Name and Messages */}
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

                            {collectionMessages[repo.full_name] && (
                              <p className="mt-2 max-w-xs text-xs text-emerald-700">
                                {collectionMessages[repo.full_name]}
                              </p>
                            )}

                            {chunkMessages[repo.full_name] && (
                              <p className="mt-2 max-w-xs text-xs text-blue-700">
                                {chunkMessages[repo.full_name]}
                              </p>
                            )}

                            {auditMessages[repo.full_name] && (
                              <p className={`mt-2 max-w-xs text-xs ${
                                auditResults[repo.full_name]
                                  ? "text-emerald-700"
                                  : "text-red-600"
                              }`}>
                                {auditMessages[repo.full_name]}
                              </p>
                            )}

                            {audit && (
                              <div className="mt-3 max-w-sm rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <p className="font-semibold text-slate-800">
                                  Audit Results: {audit.total_findings} finding(s)
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  Files scanned: {audit.total_files_collected}
                                  {" · "}
                                  Files skipped: {audit.skipped_files}
                                </p>

                                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                  <span className="rounded bg-red-100 px-2 py-1 text-red-700">
                                    Critical: {audit.severity_counts?.Critical ?? 0}
                                  </span>
                                  <span className="rounded bg-orange-100 px-2 py-1 text-orange-700">
                                    High: {audit.severity_counts?.High ?? 0}
                                  </span>
                                  <span className="rounded bg-yellow-100 px-2 py-1 text-yellow-700">
                                    Medium: {audit.severity_counts?.Medium ?? 0}
                                  </span>
                                  <span className="rounded bg-slate-200 px-2 py-1 text-slate-700">
                                    Low: {audit.severity_counts?.Low ?? 0}
                                  </span>
                                </div>

                                {audit.findings.length > 0 ? (
                                  <div className="mt-3 space-y-3">
                                    {audit.findings.map((finding, index) => (
                                      <div
                                        key={`${finding.rule_id}-${finding.file_path}-${finding.line_number}-${index}`}
                                        className="border-t border-slate-200 pt-2"
                                      >
                                        <p className="font-semibold text-slate-800">
                                          {finding.rule_id}: {finding.title}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-600">
                                          Severity: {finding.severity}
                                        </p>

                                        <p className="mt-1 break-all text-xs text-slate-500">
                                          {finding.file_path} : Line {finding.line_number}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-600">
                                          {finding.description}
                                        </p>

                                        <p className="mt-1 text-xs text-blue-700">
                                          Recommendation: {finding.recommendation}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="mt-3 text-xs text-emerald-700">
                                    No issues were detected by the current audit rules.
                                  </p>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Language */}
                          <td className="px-6 py-5 text-slate-600">
                            {repo.language || "Not detected"}
                          </td>

                          {/* Stars */}
                          <td className="px-6 py-5 text-slate-600">
                            ★ {repo.stars}
                          </td>

                          {/* Forks */}
                          <td className="px-6 py-5 text-slate-600">
                            {repo.forks}
                          </td>

                          {/* Visibility */}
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

                          {/* Last Updated */}
                          <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                            {repo.updated_at
                              ? new Date(repo.updated_at).toLocaleDateString()
                              : "Unknown"}
                          </td>

                          {/* Repository Actions */}
                          <td className="px-6 py-5">
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() => fetchPullRequests(repo)}
                                disabled={
                                  !connected ||
                                  pullRequestLoading !== "" ||
                                  collectionLoading !== "" ||
                                  chunkLoading !== "" ||
                                  auditLoading !== ""
                                }
                                className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {pullRequestLoading === repo.full_name
                                  ? "Fetching..."
                                  : "Fetch Pull Requests"}
                              </button>

                              <button
                                onClick={() => collectRepositoryCode(repo)}
                                disabled={
                                  !connected ||
                                  collectionLoading !== "" ||
                                  pullRequestLoading !== "" ||
                                  chunkLoading !== "" ||
                                  auditLoading !== ""
                                }
                                className="whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {collectionLoading === repo.full_name
                                  ? "Collecting..."
                                  : "Collect Source Code"}
                              </button>

                              <button
                                onClick={() => chunkRepositoryCode(repo)}
                                disabled={
                                  !connected ||
                                  chunkLoading !== "" ||
                                  collectionLoading !== "" ||
                                  pullRequestLoading !== "" ||
                                  auditLoading !== ""
                                }
                                className="whitespace-nowrap rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {chunkLoading === repo.full_name
                                  ? "Chunking..."
                                  : "Chunk Repository"}
                              </button>

                              <button
                                onClick={() => runRepositoryAudit(repo)}
                                disabled={
                                  !connected ||
                                  auditLoading !== "" ||
                                  chunkLoading !== "" ||
                                  collectionLoading !== "" ||
                                  pullRequestLoading !== ""
                                }
                                className="whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {auditLoading === repo.full_name
                                  ? "Auditing..."
                                  : "Run Security Audit"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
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
