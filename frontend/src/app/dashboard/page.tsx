import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import StatsCards from "@/components/dashboard/StatsCards";
import RepositoryHealthChart from "@/components/dashboard/RepositoryHealthChart";
import RecentActivity from "@/components/dashboard/RecentActivity";
import AuditSummary from "@/components/dashboard/AuditSummary";
import BackendStatus from "@/components/dashboard/BackendStatus";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="ml-64 min-h-screen">
        <Topbar />

        <div className="space-y-8 p-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome to GitHub Auditor
            </h1>

            <p className="mt-2 text-slate-500">
              Monitor your repositories and AI-powered code analysis.
            </p>
          </div>

          <StatsCards />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <RepositoryHealthChart />
            <AuditSummary />
          </div>
          <RecentActivity />
          <BackendStatus />
        </div>
      </main>
    </div>
  );
}
