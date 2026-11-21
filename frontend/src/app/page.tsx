
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  GitBranch,
  BrainCircuit,
  Search,
  Code2,
  Bug,
  Activity,
  Zap,
  CheckCircle2,
  FileCode2,
} from "lucide-react";

const features = [
  {
    icon: GitBranch,
    title: "Repository Intelligence",
    description:
      "Understand your repository structure, programming languages, dependencies, and code organization.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    icon: BrainCircuit,
    title: "AI-Powered Code Review",
    description:
      "Analyze source code with AI to identify potential bugs, security concerns, and quality issues.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    icon: Search,
    title: "Smart Code Search",
    description:
      "Find relevant code and understand different parts of your codebase with intelligent retrieval.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    icon: Bug,
    title: "Issue Detection",
    description:
      "Discover potential code problems and receive actionable suggestions for improvement.",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
  {
    icon: GitBranch,
    title: "Pull Request Analysis",
    description:
      "Review code changes and inspect possible problems before merging pull requests.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    icon: Activity,
    title: "Code Health Insights",
    description:
      "Get a clearer picture of repository quality through organized findings and analysis reports.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
];

const steps = [
  {
    number: "01",
    title: "Connect GitHub",
    description: "Connect your GitHub account and choose a repository to analyze.",
  },
  {
    number: "02",
    title: "Analyze Your Code",
    description: "Our analysis pipeline collects, processes, and understands your source code.",
  },
  {
    number: "03",
    title: "Explore AI Insights",
    description: "Review findings, understand potential issues, and improve your code.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080D19] text-white">

      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute -right-40 top-80 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="relative z-20 border-b border-white/[0.07] bg-[#080D19]/80 backdrop-blur-xl">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">

          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/20">
              <ShieldCheck size={23} />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">
                GitHub Auditor
              </span>
              <p className="text-[10px] tracking-[0.2em] text-slate-500">
                CODE INTELLIGENCE
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-9 md:flex">
            <a href="#features" className="text-sm text-slate-400 transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-slate-400 transition hover:text-white">
              How it works
            </a>
            <a href="#about" className="text-sm text-slate-400 transition hover:text-white">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-lg px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white sm:block"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="group flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              Get Started
              <ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">

        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">

          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/[0.08] px-4 py-2 text-xs font-medium text-blue-300">
              <Zap size={14} />
              AI-powered repository intelligence
              <ArrowRight size={13} />
            </div>

            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl lg:text-[68px]">
              Your codebase,
              <span className="mt-2 block bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                understood.
              </span>
              <span className="mt-2 block text-white">
                Your code, improved.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              Understand complex repositories, review pull requests, and
              discover potential code issues with AI-powered code intelligence.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="group flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-semibold shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500"
              >
                Start for Free
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </Link>

              <Link
                href="/login"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-7 py-4 font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
              >
                <Code2 size={18} />
                Sign In
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400" />
                AI-assisted analysis
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400" />
                Repository insights
              </span>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-6 rounded-[35px] bg-gradient-to-br from-blue-600/20 to-violet-600/20 blur-3xl" />

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#101827] shadow-2xl shadow-black/50">

              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs text-slate-500">GitHub Auditor / Overview</span>
                <Code2 size={17} className="text-slate-500" />
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">REPOSITORY OVERVIEW</p>
                    <h3 className="mt-1 text-xl font-bold">Project Analysis</h3>
                  </div>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
                    Demo Preview
                  </span>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">Code Quality</span>
                      <Activity size={16} className="text-blue-400" />
                    </div>
                    <div className="mt-3 flex items-end gap-2">
                      <span className="text-3xl font-bold">92</span>
                      <span className="mb-1 text-xs text-slate-500">/ 100</span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">AI Findings</span>
                      <Bug size={16} className="text-violet-400" />
                    </div>
                    <div className="mt-3 flex items-end gap-2">
                      <span className="text-3xl font-bold">08</span>
                      <span className="mb-1 text-xs text-slate-500">Demo data</span>
                    </div>
                    <p className="mt-3 text-xs text-violet-300">Illustrative preview</p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm font-semibold">Analysis Summary</span>
                    <span className="text-xs text-slate-500">Preview</span>
                  </div>

                  <div className="space-y-4">
                    {[
                      { name: "Security review", width: "85%", color: "bg-violet-400" },
                      { name: "Code structure", width: "92%", color: "bg-blue-400" },
                      { name: "Maintainability", width: "76%", color: "bg-cyan-400" },
                    ].map((item) => (
                      <div key={item.name}>
                        <div className="mb-2 flex justify-between text-xs">
                          <span className="text-slate-400">{item.name}</span>
                          <span className="text-slate-300">{item.width}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-700">
                          <div className={`h-full rounded-full ${item.color}`} style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3 rounded-lg border border-amber-400/10 bg-amber-400/[0.04] p-3">
                    <div className="rounded-lg bg-amber-400/10 p-2 text-amber-400">
                      <Bug size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">Potential issue detected</p>
                      <p className="mt-1 text-[11px] text-slate-500">Example finding · Authentication module</p>
                    </div>
                    <ArrowUpRight size={15} className="ml-auto text-slate-500" />
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-blue-400/10 bg-blue-400/[0.04] p-3">
                    <div className="rounded-lg bg-blue-400/10 p-2 text-blue-400">
                      <FileCode2 size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">Repository structure analyzed</p>
                      <p className="mt-1 text-[11px] text-slate-500">Example activity · Source files</p>
                    </div>
                    <CheckCircle2 size={15} className="ml-auto text-emerald-400" />
                  </div>
                </div>

              </div>
            </div>

            <div className="absolute -bottom-7 -left-5 hidden rounded-xl border border-white/10 bg-[#172337] p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/15 p-2 text-blue-400">
                  <BrainCircuit size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold">AI Code Intelligence</p>
                  <p className="mt-1 text-[10px] text-slate-500">Illustrative dashboard preview</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 border-y border-white/[0.06] bg-white/[0.015] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-400">
              Powerful Capabilities
            </span>
            <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
              Everything your codebase needs.
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              A unified workspace designed to help developers understand,
              inspect, and improve their software projects.
            </p>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-white/[0.08] bg-[#101827]/80 p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-400/30 hover:bg-[#142035]"
                >
                  <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg} ${feature.color}`}>
                    <Icon size={23} />
                  </div>

                  <h3 className="text-lg font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-blue-400 opacity-0 transition group-hover:opacity-100">
                    Explore capability <ArrowRight size={14} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative z-10 px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-violet-400">
              Simple Workflow
            </span>
            <h2 className="mt-5 text-3xl font-bold sm:text-5xl">
              From repository to insights.
            </h2>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.number} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-xl font-bold text-blue-400">
                  {step.number}
                </div>

                <h3 className="mt-6 text-xl font-bold">{step.title}</h3>

                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-400">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="absolute left-[calc(50%+55px)] top-8 hidden w-[calc(100%-110px)] border-t border-dashed border-slate-700 md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="relative z-10 px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 via-[#111C32] to-violet-600/20 p-10 text-center sm:p-16">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-300">
            <ShieldCheck size={30} />
          </div>

          <h2 className="mx-auto mt-7 max-w-2xl text-3xl font-bold sm:text-5xl">
            Make your next code review smarter.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
            Bring your repositories into one intelligent workspace.
            Start exploring AI-powered code analysis with GitHub Auditor.
          </p>

          <Link
            href="/signup"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-8 py-4 font-semibold shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-500"
          >
            Create Your Account
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <ShieldCheck size={22} className="text-blue-400" />
            <span className="font-bold">GitHub Auditor</span>
          </div>

          <p className="text-center text-xs text-slate-500">
            AI-powered GitHub repository intelligence.
          </p>

          <div className="flex gap-5 text-sm text-slate-400">
            <Link href="/login" className="transition hover:text-white">
              Login
            </Link>
            <Link href="/signup" className="transition hover:text-white">
              Sign Up
            </Link>
          </div>
        </div>

        <p className="mt-7 text-center text-xs text-slate-600">
          © 2026 GitHub Auditor. All rights reserved.
        </p>
      </footer>

    </main>
  );
}
