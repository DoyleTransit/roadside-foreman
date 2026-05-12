import Link from "next/link";
import { ArrowLeft, ClipboardCheck, MessageSquare, UserRound, Wrench } from "lucide-react";
import { getUserCase } from "@/lib/user/cases";

export const dynamic = "force-dynamic";

export default async function UserCaseDetailPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  const { user, caseRecord, messages, outcomes, error } = await getUserCase(caseId);

  return (
    <main className="min-h-screen bg-[#070808] px-4 py-4 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link href="/cases" className="mb-5 flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
          <ArrowLeft size={18} />
          Saved cases
        </Link>

        {!user && (
          <section className="rounded-lg border border-stone-800 bg-[#101211] p-6">
            <h1 className="text-2xl font-semibold">Sign in to view this case.</h1>
            <Link href="/signin" className="mt-4 inline-block rounded-md bg-amber-500 px-4 py-3 font-bold text-black">
              Sign in
            </Link>
          </section>
        )}

        {error && (
          <div className="rounded-md border border-red-900 bg-red-950/40 p-4 text-sm text-red-100">
            {error}
          </div>
        )}

        {caseRecord && (
          <>
            <section className="rounded-lg border border-stone-800 bg-[#101211] p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-500">Saved Case</p>
              <h1 className="mt-2 text-2xl font-semibold">{caseRecord.symptom_summary || "No summary yet"}</h1>
            </section>

            <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
              <div className="rounded-lg border border-stone-800 bg-[#101211] p-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <MessageSquare size={20} />
                  <h2 className="font-semibold">Conversation</h2>
                </div>
                <div className="mt-4 space-y-3">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${message.author_type === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {message.author_type !== "user" && (
                        <div className="mt-1 h-8 w-8 rounded-md border border-stone-700 bg-stone-900 p-1.5 text-amber-400">
                          <Wrench size={18} />
                        </div>
                      )}
                      <div
                        className={`max-w-[82%] rounded-lg px-4 py-3 text-sm leading-6 ${
                          message.author_type === "user"
                            ? "bg-amber-500 text-black"
                            : message.author_type === "mechanic"
                              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-50"
                              : "border border-stone-800 bg-[#171918] text-stone-200"
                        }`}
                      >
                        {message.author_type === "mechanic" && (
                          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300/80">
                            {message.author_name || "Mechanic"}
                          </p>
                        )}
                        {message.content}
                      </div>
                      {message.author_type === "user" && (
                        <div className="mt-1 h-8 w-8 rounded-md border border-stone-700 bg-stone-900 p-1.5 text-stone-300">
                          <UserRound size={18} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <aside className="rounded-lg border border-stone-800 bg-[#101211] p-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <ClipboardCheck size={20} />
                  <h2 className="font-semibold">Outcome</h2>
                </div>
                <div className="mt-4 space-y-3">
                  {outcomes.length ? (
                    outcomes.map((outcome) => (
                      <div key={outcome.id} className="rounded-md border border-stone-800 bg-black/20 p-3">
                        <p className="text-sm leading-6 text-stone-200">{outcome.user_note}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-stone-500">No outcome note yet.</p>
                  )}
                </div>
              </aside>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
