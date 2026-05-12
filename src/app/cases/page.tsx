import Link from "next/link";
import { ArrowLeft, ClipboardList, LockKeyhole } from "lucide-react";
import { getUserCases } from "@/lib/user/cases";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export default async function CasesPage() {
  const { user, cases, error } = await getUserCases();

  return (
    <main className="min-h-screen bg-[#070808] px-4 py-4 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="mb-5 flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
          <ArrowLeft size={18} />
          Toolbox
        </Link>

        <section className="rounded-lg border border-stone-800 bg-[#101211] p-6">
          <ClipboardList className="text-amber-400" />
          <h1 className="mt-4 text-2xl font-semibold">Saved cases</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-300">
            Your diagnostic history, mechanic replies, and outcome notes.
          </p>

          {!user && (
            <div className="mt-5 flex gap-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
              <LockKeyhole size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Sign in to see saved cases.</p>
                <Link href="/signin" className="mt-2 inline-block underline">
                  Sign in
                </Link>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-md border border-red-900 bg-red-950/40 p-4 text-sm text-red-100">
              {error}
            </div>
          )}

          {user && (
            <div className="mt-5 space-y-3">
              {cases.length ? (
                cases.map((caseRecord) => (
                  <Link
                    key={caseRecord.id}
                    href={`/cases/${caseRecord.id}`}
                    className="block rounded-md border border-stone-800 bg-[#171918] p-4 transition hover:border-stone-600"
                  >
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-md border border-stone-700 px-2 py-1 text-stone-400">
                        {caseRecord.system_category ?? "uncategorized"}
                      </span>
                      <span className="rounded-md border border-stone-700 px-2 py-1 text-stone-400">
                        {caseRecord.status.replaceAll("_", " ")}
                      </span>
                      {caseRecord.safety_label && (
                        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-200">
                          {caseRecord.safety_label.replaceAll("_", " ")}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 text-sm font-semibold leading-6 text-stone-100">
                      {caseRecord.symptom_summary || "No summary yet"}
                    </h2>
                    <p className="mt-2 text-xs text-stone-500">
                      Updated {formatDate(caseRecord.updated_at)}
                    </p>
                  </Link>
                ))
              ) : (
                <p className="rounded-md border border-stone-800 bg-black/20 p-4 text-sm text-stone-500">
                  No saved cases yet. Start a diagnosis and create an account to keep it.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
