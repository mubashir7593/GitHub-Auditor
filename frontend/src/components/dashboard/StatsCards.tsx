const stats = [
  {
    title: "Total Repositories",
    value: "12",
    change: "+3 this month",
    icon: "📁",
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Pull Requests",
    value: "48",
    change: "8 awaiting review",
    icon: "🔀",
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Issues Detected",
    value: "126",
    change: "24 high priority",
    icon: "⚠️",
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Average Health Score",
    value: "87%",
    change: "+5% this month",
    icon: "🛡️",
    color: "bg-emerald-100 text-emerald-600",
  },
];

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              {stat.title}
            </p>

            <div className={`rounded-lg p-3 ${stat.color}`}>
              <span className="text-xl">{stat.icon}</span>
            </div>
          </div>

          <h2 className="mt-4 text-3xl font-bold text-slate-900">
            {stat.value}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {stat.change}
          </p>
        </div>
      ))}
    </div>
  );
}