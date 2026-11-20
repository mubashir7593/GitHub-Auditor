
export default function Topbar() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">

      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Dashboard
        </h2>

        <p className="text-sm text-slate-500">
          Monitor your repository health
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:flex">
          <span>⌕</span>
          <span className="text-sm text-slate-400">
            Search repositories...
          </span>
        </div>

        <button
          aria-label="Notifications"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          ♧
        </button>

        <button className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          ◈ Connect GitHub
        </button>

      </div>
    </header>
  );
}
