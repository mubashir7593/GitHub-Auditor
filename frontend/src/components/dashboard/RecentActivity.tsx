
const activities = [
  {
    repository: "frontend-app",
    action: "Repository audit completed",
    time: "10 minutes ago",
    status: "Completed",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    repository: "backend-api",
    action: "Pull request analysis completed",
    time: "35 minutes ago",
    status: "Completed",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    repository: "authentication-service",
    action: "Security issues detected",
    time: "1 hour ago",
    status: "Issues Found",
    color: "bg-orange-100 text-orange-700",
  },
  {
    repository: "payment-service",
    action: "Repository indexing in progress",
    time: "2 hours ago",
    status: "Processing",
    color: "bg-blue-100 text-blue-700",
  },
];

export default function RecentActivity() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">
          Recent Activity
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Latest repository audits and analysis activities
        </p>
      </div>

      <div className="space-y-5">
        {activities.map((activity) => (
          <div
            key={activity.repository}
            className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
          >
            <div>
              <h3 className="font-semibold text-slate-800">
                {activity.repository}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {activity.action}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {activity.time}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${activity.color}`}
            >
              {activity.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
