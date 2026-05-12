import Link from "next/link";
import { ArrowLeft, BookOpen, LockKeyhole } from "lucide-react";
import { sampleKnowledge } from "@/lib/roadside";

export default function KnowledgePage() {
  return (
    <main className="min-h-screen bg-[#070808] px-4 py-4 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-5 flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
          <ArrowLeft size={18} />
          Toolbox
        </Link>
        <section className="rounded-lg border border-stone-800 bg-[#101211] p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <BookOpen className="text-amber-400" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-amber-500">Knowledge Toolbox</p>
              <h1 className="mt-1 text-2xl font-semibold">Problem-first repair cards and guides.</h1>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {sampleKnowledge.map((item) => (
              <article key={item.title} className="rounded-md border border-stone-800 bg-[#171918] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-stone-500">{item.category}</p>
                    <h2 className="mt-2 text-lg font-semibold">{item.title}</h2>
                  </div>
                  <span className="rounded-md border border-stone-700 px-2 py-1 text-xs text-stone-400">{item.format}</span>
                </div>
                <p className="mt-4 text-sm text-stone-400">Safety lens: {item.risk}</p>
              </article>
            ))}
          </div>
          <div className="mt-5 flex gap-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
            <LockKeyhole size={18} className="mt-0.5 shrink-0" />
            <p>Guests see previews. A free account unlocks the full basic guide library.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
