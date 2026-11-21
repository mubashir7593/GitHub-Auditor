
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { title: "Overview", href: "/dashboard", icon: "▦" },
  { title: "Repositories", href: "/repositories", icon: "◈" },
  { title: "Pull Requests", href: "/pull-requests", icon: "⑂" },
  { title: "Settings", href: "/settings", icon: "⚙" },
];

export default function Sidebar() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      setLoading(false);
      alert("Logout failed: " + error.message);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950 text-white">

      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-blue-600 p-2 text-xl">
          🛡
        </div>

        <div>
          <h1 className="text-lg font-bold">GitHub Auditor</h1>
          <p className="text-xs text-slate-400">
            AI Code Intelligence
          </p>
        </div>
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <span className="w-6 text-center text-lg">
                {item.icon}
              </span>
              {item.title}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
            🤖
          </div>

          <div>
            <p className="text-sm font-semibold">AI Engine</p>
            <p className="text-xs text-emerald-400">
              Ready for analysis
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Version 1.0.0
        </p>

        <button
          onClick={handleLogout}
          disabled={loading}
          className="mt-5 w-full rounded-lg border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
        >
          {loading ? "Logging out..." : "↪ Logout"}
        </button>
      </div>

    </aside>
  );
}
