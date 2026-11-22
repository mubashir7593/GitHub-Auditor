
const issueStats = [
  {
    label: "Critical",
    count: 0,
    color: "bg-red-500",
    textColor: "text-red-600",
  },
  {
    label: "High",
    count: 0,
    color: "bg-orange-500",
    textColor: "text-orange-600",
  },
  {
    label: "Medium",
    count: 0,
    color: "bg-yellow-500",
    textColor: "text-yellow-600",
  },
  {
    label: "Low",
    count: 0,
    color: "bg-blue-500",
    textColor: "text-blue-600",
  },
];

export default function AuditSummary() {
  const totalIssues = issueStats.reduce(
    (total, issue) => total + issue.count,
    0
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            AI Audit Summary
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Overview of detected code issues
          </p>
        </div>

        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600">
          AI Analysis
        </span>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Total detected issues
          </p>

          <h3 className="mt-1 text-3xl font-bold text-slate-900">
            {totalIssues}
          </h3>
        </div>

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-2xl">
          <span role="img" aria-label="Robot">
            🤖
          </span>
        </div>
      </div>

      <div className="mb-6 flex h-3 overflow-hidden rounded-full bg-slate-100">
        {issueStats.map((issue) => (
          <div
            key={issue.label}
            className={issue.color}
            style={{
              width: totalIssues > 0
                ? `${(issue.count / totalIssues) * 100}%`
                : "0%",
            }}
          />
        ))}
      </div>

      <div className="space-y-4">
        {issueStats.map((issue) => (
          <div
            key={issue.label}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span
                className={`h-3 w-3 rounded-full ${issue.color}`}
              />

              <span className="text-sm font-medium text-slate-600">
                {issue.label} Priority
              </span>
            </div>

            <span className={`font-bold ${issue.textColor}`}>
              {issue.count}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">
          No Audits Completed Yet
        </p>

        <p className="mt-1 text-xs text-amber-700">
          Your repositories are connected, but the AI audit engine
          has not been implemented yet. Detected issues will appear
          here after an audit is completed.
        </p>
      </div>
    </div>
  );
}
