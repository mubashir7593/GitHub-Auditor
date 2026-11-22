
"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { authenticatedFetch } from "@/lib/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface GitHubConnection {
  id: string;
  github_username: string;
}

interface Repository {
  name: string;
  full_name: string;
}

interface SearchResult {
  id: string;
  repository_name: string;
  file_path: string;
  chunk_index: number;
  chunk_content: string;
  start_line: number;
  end_line: number;
  similarity: number;
}

interface SearchResponse {
  success: boolean;
  query: string;
  total_results: number;
  results: SearchResult[];
}

interface ExplanationSource {
  file_path: string;
  start_line: number;
  end_line: number;
  chunk_content: string;
  similarity: number;
}

interface ExplanationResponse {
  success: boolean;
  query: string;
  total_sources: number;
  answer: string;
  sources: ExplanationSource[];
}

export default function SemanticSearchPage() {
  const [connections, setConnections] = useState<GitHubConnection[]>([]);
  const [repositories, setRepositories] = useState<Repository[]>([]);

  const [selectedConnectionId, setSelectedConnectionId] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  // AI Code Explanation state
  const [explanation, setExplanation] = useState("");
  const [explanationSources, setExplanationSources] = useState<
    ExplanationSource[]
  >([]);
  const [explaining, setExplaining] = useState(false);
  const [explanationError, setExplanationError] = useState("");

  const [loadingConnections, setLoadingConnections] = useState(false);
  const [loadingRepositories, setLoadingRepositories] = useState(false);
  const [searching, setSearching] = useState(false);

  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  // Load connected GitHub accounts
  async function fetchConnections() {
    setLoadingConnections(true);
    setError("");

    try {
      const response = await authenticatedFetch("/github/connections");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load GitHub accounts.");
      }

      const accounts: GitHubConnection[] = data.connections || [];

      setConnections(accounts);

      if (accounts.length > 0) {
        const firstConnectionId = accounts[0].id;

        setSelectedConnectionId(firstConnectionId);

        await fetchRepositories(firstConnectionId);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load GitHub accounts."
      );
    } finally {
      setLoadingConnections(false);
    }
  }

  // Load repositories for the selected GitHub account
  async function fetchRepositories(connectionId: string) {
    if (!connectionId) {
      setRepositories([]);
      return;
    }

    setLoadingRepositories(true);
    setRepositories([]);
    setSelectedRepository("");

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
        throw new Error(data.detail || "Unable to load repositories.");
      }

      setRepositories(data.repositories || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load repositories."
      );
    } finally {
      setLoadingRepositories(false);
    }
  }

  // Handle GitHub account selection
  async function handleAccountChange(connectionId: string) {
    setSelectedConnectionId(connectionId);
    setSearchResults([]);
    setSearched(false);

    setExplanation("");
    setExplanationSources([]);
    setExplanationError("");

    setError("");

    await fetchRepositories(connectionId);
  }

  // Perform semantic code search
  async function handleSearch() {
    if (!query.trim()) {
      setError("Please enter a question or search query.");
      return;
    }

    if (!selectedConnectionId) {
      setError("Please connect and select a GitHub account first.");
      return;
    }

    setSearching(true);
    setError("");
    setSearchResults([]);
    setSearched(false);

    try {
      const response = await authenticatedFetch("/search/code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query.trim(),
          match_count: 10,
          connection_id: selectedConnectionId,
          repository_name: selectedRepository || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Semantic code search failed."
        );
      }

      const result: SearchResponse = data;

      setSearchResults(result.results || []);
      setSearched(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during search."
      );
    } finally {
      setSearching(false);
    }
  }

  // Generate an AI explanation of the selected repository code
  async function handleExplain() {
    if (!query.trim()) {
      setExplanationError("Please enter a question first.");
      return;
    }

    if (!selectedConnectionId) {
      setExplanationError("Please select a GitHub account first.");
      return;
    }

    setExplaining(true);
    setExplanation("");
    setExplanationSources([]);
    setExplanationError("");

    try {
      const response = await authenticatedFetch("/search/explain", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query.trim(),
          match_count: 5,
          connection_id: selectedConnectionId,
          repository_name: selectedRepository || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "AI code explanation failed."
        );
      }

      const result: ExplanationResponse = data;

      setExplanation(result.answer || "");
      setExplanationSources(result.sources || []);
    } catch (err) {
      setExplanationError(
        err instanceof Error
          ? err.message
          : "Unable to generate AI explanation."
      );
    } finally {
      setExplaining(false);
    }
  }

  // Load GitHub accounts when page opens
  useEffect(() => {
    fetchConnections();
  }, []);

  const selectedAccount = connections.find(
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
              Semantic Search & AI Code Assistant
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Search your GitHub source code and get AI-powered
              explanations using natural-language questions.
            </p>
          </div>

          {/* Search Panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <h2 className="text-lg font-bold text-slate-900">
              Ask Your Codebase
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Search for relevant code or ask AI to explain how
              your repository works.
            </p>

            {/* GitHub Account */}
            <div className="mt-6">
              <label
                htmlFor="github-account"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                GitHub Account
              </label>

              <select
                id="github-account"
                value={selectedConnectionId}
                onChange={(event) =>
                  handleAccountChange(event.target.value)
                }
                disabled={loadingConnections || connections.length === 0}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {loadingConnections
                    ? "Loading accounts..."
                    : connections.length === 0
                    ? "No GitHub accounts connected"
                    : "Select GitHub account"}
                </option>

                {connections.map((account) => (
                  <option key={account.id} value={account.id}>
                    @{account.github_username}
                  </option>
                ))}
              </select>
            </div>

            {/* Repository */}
            <div className="mt-5">
              <label
                htmlFor="repository"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Repository
              </label>

              <select
                id="repository"
                value={selectedRepository}
                onChange={(event) => {
                  setSelectedRepository(event.target.value);
                  setSearchResults([]);
                  setSearched(false);
                  setExplanation("");
                  setExplanationSources([]);
                  setExplanationError("");
                }}
                disabled={
                  loadingRepositories ||
                  repositories.length === 0 ||
                  !selectedConnectionId
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {loadingRepositories
                    ? "Loading repositories..."
                    : repositories.length === 0
                    ? "No repositories available"
                    : "All repositories"}
                </option>

               {repositories.map((repo) => (
  <option key={repo.full_name} value={repo.full_name}>
    {repo.full_name}
  </option>
))}
              </select>

              <p className="mt-2 text-xs text-slate-500">
                Select a repository or search across all repositories
                belonging to this GitHub account.
              </p>
            </div>

            {/* Search Query */}
            <div className="mt-5">
              <label
                htmlFor="search-query"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Your Question
              </label>

              <textarea
                id="search-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !searching &&
                    !explaining
                  ) {
                    event.preventDefault();
                    handleSearch();
                  }
                }}
                rows={4}
                maxLength={2000}
                placeholder="Example: How does the repository collector read source files from GitHub?"
                className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {query.length}/2000 characters
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">

              <button
                type="button"
                onClick={handleSearch}
                disabled={
                  searching ||
                  explaining ||
                  !query.trim() ||
                  !selectedConnectionId
                }
                className="w-full rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {searching ? "Searching Code..." : "Search Code"}
              </button>

              <button
                type="button"
                onClick={handleExplain}
                disabled={
                  explaining ||
                  searching ||
                  !query.trim() ||
                  !selectedConnectionId
                }
                className="w-full rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {explaining ? "AI is Thinking..." : "Ask AI to Explain"}
              </button>

            </div>

            {selectedAccount && (
              <p className="mt-3 text-xs text-slate-500">
                Connected as @{selectedAccount.github_username}
              </p>
            )}

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {explanationError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {explanationError}
              </div>
            )}
          </div>

          {/* AI Explanation */}
          {(explaining || explanation) && (
            <div className="overflow-hidden rounded-xl border border-violet-200 bg-white shadow-sm">

              <div className="border-b border-violet-100 bg-violet-50 p-5">
                <h2 className="text-lg font-bold text-violet-900">
                  AI Code Explanation
                </h2>

                <p className="mt-1 text-sm text-violet-700">
                  Gemini is explaining your repository code using
                  retrieved source files.
                </p>
              </div>

              {explaining && (
                <div className="p-8 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    AI is analyzing your code...
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Retrieving relevant code and generating an explanation.
                  </p>
                </div>
              )}

              {!explaining && explanation && (
                <div className="space-y-6 p-5 sm:p-6">

                  <div>
                    <h3 className="mb-3 font-semibold text-slate-900">
                      Explanation
                    </h3>

                   <div className="break-words text-sm leading-7 text-slate-700">
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      h1: ({ ...props }) => (
        <h1
          className="mb-4 mt-6 text-2xl font-bold text-slate-900"
          {...props}
        />
      ),

      h2: ({ ...props }) => (
        <h2
          className="mb-3 mt-6 text-xl font-bold text-slate-900"
          {...props}
        />),
      h3: ({ ...props }) => (
        <h3
          className="mb-2 mt-5 text-lg font-semibold text-slate-900"
          {...props}
        />
      ),

      p: ({ ...props }) => (
        <p
          className="mb-4 leading-7 text-slate-700"
          {...props}
        />
      ),

      ul: ({ ...props }) => (
        <ul
          className="mb-4 ml-6 list-disc space-y-2"
          {...props}
        />
      ),

      ol: ({ ...props }) => (
        <ol
          className="mb-4 ml-6 list-decimal space-y-2"
          {...props}
        />
      ),

      li: ({ ...props }) => (
        <li className="pl-1" {...props} />
      ),

      strong: ({ ...props }) => (
        <strong
          className="font-bold text-slate-900"
          {...props}
        />
      ),

      blockquote: ({ ...props }) => (
        <blockquote
          className="my-4 border-l-4 border-violet-400 bg-violet-50 px-4 py-2 text-slate-700"
          {...props}
        />
      ),

      pre: ({ ...props }) => (
        <pre
          className="my-4 max-w-full overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100"
          {...props}
        />
      ),

      code: ({ className, ...props }) => (
        <code
          className={`rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm text-violet-700 ${className || ""}`}
          {...props}
        />
      ),

      hr: () => (
        <hr className="my-6 border-slate-200" />
      ),

      table: ({ ...props }) => (
        <div className="my-4 overflow-x-auto">
          <table
            className="w-full border-collapse text-left text-sm"
            {...props}
          />
        </div>
      ),

      th: ({ ...props }) => (
        <th
          className="border border-slate-200 bg-slate-100 px-3 py-2 font-semibold"
          {...props}
        />
      ),

      td: ({ ...props }) => (
        <td
          className="border border-slate-200 px-3 py-2"
          {...props}
        />
      ),

      a: ({ ...props }) => (
        <a
          className="text-blue-600 underline hover:text-blue-800"
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        />
      ),
    }}
  >
    {explanation}
  </ReactMarkdown>
</div>
                  </div>

                  <div className="border-t border-slate-200 pt-5">
                    <h3 className="font-semibold text-slate-900">
                      Source Code References
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {explanationSources.length} source chunk(s)
                      provided to Gemini.
                    </p>

                    <div className="mt-4 space-y-4">
                      {explanationSources.map((source, index) => (
                        <div
                          key={`${source.file_path}-${source.start_line}-${index}`}
                          className="overflow-hidden rounded-lg border border-slate-200"
                        >
                          <div className="flex flex-col justify-between gap-2 bg-slate-50 p-4 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-violet-700">
                                Source [{index + 1}]
                              </p>

                              <p className="mt-1 break-all text-sm font-semibold text-blue-700">
                                {source.file_path}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Lines {source.start_line}–{source.end_line}
                              </p>
                            </div>

                            <span className="w-fit shrink-0 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                              Similarity:{" "}
                              {Number(source.similarity).toFixed(3)}
                            </span>
                          </div>

                          <div className="p-4">
                            <pre className="max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
                              <code>{source.chunk_content}</code>
                            </pre>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* Semantic Search Results */}
          {searched && (
            <div className="space-y-5">

              {/* Results Heading */}
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Search Results
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {searchResults.length} matching code chunk(s) found.
                  </p>
                </div>

                <span className="w-fit rounded-full bg-blue-100 px-4 py-2 text-xs font-semibold text-blue-700">
                  Semantic Search
                </span>
              </div>

              {/* No Results */}
              {searchResults.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                  <h3 className="font-semibold text-slate-800">
                    No matching code found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Try another question, or make sure this repository
                    has already been chunked and its embeddings saved.
                  </p>
                </div>
              )}

              {/* Result Cards */}
              {searchResults.map((result, index) => (
                <div
                  key={result.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Result {index + 1}
                      </p>

                      <h3 className="mt-1 break-all font-semibold text-blue-700">
                        {result.file_path}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Repository: {result.repository_name}
                        {" · "}
                        Lines {result.start_line}–{result.end_line}
                      </p>
                    </div>

                    <div className="w-fit shrink-0 rounded-lg bg-emerald-50 px-3 py-2">
                      <p className="text-xs text-emerald-700">
                        Similarity
                      </p>

                      <p className="font-bold text-emerald-800">
                        {Number(result.similarity).toFixed(3)}
                      </p>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Matching Code
                    </p>

                    <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
                      <code>{result.chunk_content}</code>
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Initial State */}
          {!searched && !searching && !explanation && !explaining && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <h3 className="font-semibold text-slate-800">
                Ready to explore your code
              </h3>

              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
                Choose a GitHub account, select a repository,
                and ask a question. You can search matching code
                or ask AI to explain how your code works.
              </p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
