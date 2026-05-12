import Link from "next/link";
import { ArrowRight, CheckCircle2, Gauge, LockKeyhole, Radio } from "lucide-react";
import { coreActions, prioritySystems, quickStats, truckMemoryPrompts } from "@/lib/roadside";
import { AuthStatus } from "@/components/auth-status";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#070808] text-stone-100">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between border-b border-stone-800 pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-amber-500">Roadside Foreman</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal text-stone-50">
              Open the toolbox. Tell it what is happening.
            </h1>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <AuthStatus />
            <Link
              href="/diagnose"
              className="flex items-center gap-2 rounded-md bg-amber-500 px-4 py-3 text-sm font-bold text-black shadow-[0_0_0_1px_rgba(245,158,11,0.2)] transition hover:bg-amber-400"
            >
              Start <ArrowRight size={18} />
            </Link>
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="rounded-lg border border-stone-800 bg-[#101211] p-4 shadow-2xl shadow-black/30 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-amber-400">
                <Gauge size={26} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-stone-50 sm:text-3xl">
                  Roadside-first diagnostic help for owner operators.
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-7 text-stone-300">
                  Start with a plain-language problem. The Foreman organizes the case,
                  asks the next useful questions, watches for safety risk, and flags a
                  mechanic when it needs another set of eyes.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {coreActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className={`group rounded-md border p-4 transition ${
                    action.primary
                      ? "border-amber-500 bg-amber-500 text-black hover:bg-amber-400"
                      : "border-stone-800 bg-[#171918] hover:border-stone-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <action.icon size={24} />
                    <ArrowRight size={18} className="transition group-hover:translate-x-1" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{action.title}</h3>
                  <p className={`mt-2 text-sm leading-6 ${action.primary ? "text-black/75" : "text-stone-400"}`}>
                    {action.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <aside className="rounded-lg border border-stone-800 bg-[#0d0f0e] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-amber-400">
              <Radio size={20} />
              <h2 className="font-semibold">Early Access</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-300">
              This is brand new. The more real cases and outcomes it sees, the better
              the Foreman gets. Mechanic review is best-effort while coverage grows.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {quickStats.map((stat) => (
                <div key={stat.label} className="rounded-md border border-stone-800 bg-black/30 p-3">
                  <p className="text-lg font-bold text-stone-50">{stat.value}</p>
                  <p className="mt-1 text-xs text-stone-500">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-3">
              {truckMemoryPrompts.map((item) => (
                <div key={item.text} className="flex gap-3 rounded-md bg-stone-900/60 p-3 text-sm text-stone-300">
                  <item.icon size={18} className="mt-0.5 shrink-0 text-stone-500" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-lg border border-stone-800 bg-[#101211] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <LockKeyhole size={19} className="text-amber-400" />
              <h2 className="font-semibold">Trust Rules</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-stone-300">
              <li className="flex gap-2">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                No hard “safe to drive” promises.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                User gets a few helpful replies before signup.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                Human mechanic messages show first names.
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-stone-800 bg-[#101211] p-4 sm:p-5">
            <h2 className="font-semibold">Day-One Problem Areas</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {prioritySystems.map((system) => (
                <span key={system} className="rounded-md border border-stone-700 bg-[#191c1b] px-3 py-2 text-sm text-stone-300">
                  {system}
                </span>
              ))}
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
