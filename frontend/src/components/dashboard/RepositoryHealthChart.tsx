
"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { authenticatedFetch } from "@/lib/api";

type Repository = {
  id: string;
  name?: string;
  language?: string | null;
};

type RepositoriesResponse = {
  count?: number;
  repositories?: Repository[];
};

type LanguageData = {
  name: string;
  repositories: number;
};

export default function RepositoryHealthChart() {
  const [chartData, setChartData] = useState<LanguageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalRepositories, setTotalRepositories] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRepositoryLanguages() {
      try {
        setLoading(true);
        setError("");

        const response = await authenticatedFetch(
          "/database/repositories"
        );

        if (!response.ok) {
          throw new Error("Failed to load repository data.");
        }

        const data =
          (await response.json()) as RepositoriesResponse;

        const repositories = data.repositories ?? [];

        const languageCounts: Record<string, number> = {};

        repositories.forEach((repository) => {
          const language =
            repository.language?.trim() || "Unknown";

          languageCounts[language] =
            (languageCounts[language] ?? 0) + 1;
        });

        const sortedLanguages = Object.entries(languageCounts)
          .map(([name, repositories]) => ({
            name,
            repositories,
          }))
          .sort((a, b) => b.repositories - a.repositories);

        const topLanguages = sortedLanguages.slice(0, 5);
        const remainingLanguages = sortedLanguages.slice(5);

        if (remainingLanguages.length > 0) {
          topLanguages.push({
            name: "Other",
            repositories: remainingLanguages.reduce(
              (total, item) => total + item.repositories,
              0
            ),
          });
        }

        if (!cancelled) {
          setChartData(topLanguages);
          setTotalRepositories(
            typeof data.count === "number"
              ? data.count
              : repositories.length
          );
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

    loadRepositoryLanguages();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">
          Repositories by Language
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Programming language distribution across your repositories
        </p>

        <p className="mt-2 text-sm font-medium text-slate-700">
          Total repositories: {loading ? "..." : totalRepositories}
        </p>
      </div>

      {loading ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-500">
          Loading repository data...
        </div>
      ) : error ? (
        <div className="flex h-72 items-center justify-center text-sm text-red-600">
          {error}
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center text-center">
          <p className="font-medium text-slate-700">
            No repository data available
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Fetch and save your GitHub repositories first.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  `${value} repositories`,
                  "Count",
                ]}
              />

              <Bar
                dataKey="repositories"
                name="Repositories"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
                barSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
