
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

const pullRequests = [
  {
    id: "#104",
    title: "Add user authentication",
    repository: "backend-api",
    author: "developer1",
    date: "Nov 20, 2026",
    issues: 2,
    status: "Review Required",
  },
  {
    id: "#103",
    title: "Update dashboard UI",
    repository: "frontend-app",
    author: "developer2",
    date: "Nov 19, 2026",
    issues: 0,
    status: "Approved",
  },
  {
    id: "#102",
    title: "Fix payment validation",
    repository: "payment-service",
    author: "developer3",
    date: "Nov 18, 2026",
    issues: 5,
    status: "Changes Requested",
  },
  {
    id: "#101",
    title: "Improve API error handling",
    repository: "backend-api",
    author: "developer1",
    date: "Nov 17, 2026",
    issues: 1,
    status: "Review Required",
  },
];

export default function PullRequestsPage() {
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
              Review pull requests with AI-powered code analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Total Pull Requests</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">48</h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Awaiting Review</p>
              <h2 className="mt-2 text-3xl font-bold text-orange-600">12</h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">AI Reviewed</p>
              <h2 className="mt-2 text-3xl font-bold text-emerald-600">36</h2>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Recent Pull Requests
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                AI review results and pull request information
              </p>
            </div>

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
                    <tr key={pr.id} className="transition hover:bg-slate-50">
                      <td className="px-6 py-5">
                        <p className="font-semibold text-blue-600">{pr.id}</p>
                        <p className="mt-1 font-medium text-slate-800">
                          {pr.title}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                        {pr.repository}
                      </td>

                      <td className="px-6 py-5 text-slate-600">
                        {pr.author}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                        {pr.date}
                      </td>

                      <td className="px-6 py-5 font-semibold text-slate-700">
                        {pr.issues}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            pr.status === "Approved"
                              ? "bg-emerald-100 text-emerald-700"
                              : pr.status === "Changes Requested"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {pr.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
