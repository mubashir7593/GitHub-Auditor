
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { title: "Overview", href: "/dashboard" },
  { title: "Repositories", href: "/repositories" },
  { title: "Pull Requests", href: "/pull-requests" },
  { title: "Semantic Search", href: "/search" },
  { title: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
        className="fixed left-4 top-4 z-[60] flex h-11 w-11 items-center justify-center rounded-lg bg-slate-950 text-xl text-white shadow-lg md:hidden"
      >
        ☰
      </button>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950 text-white transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-800 px-6">
          <div>
            <h1 className="text-lg font-bold">GitHub Auditor</h1>
            <p className="text-xs text-slate-400">
              AI Code Intelligence
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="text-2xl text-slate-400 hover:text-white md:hidden"
          >
            ×
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition
                    ${
                      active
                        ? "bg-blue-600 font-semibold text-white"
                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                    }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom section */}
        <div className="mt-auto border-t border-slate-800 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              AI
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
            {loading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}
