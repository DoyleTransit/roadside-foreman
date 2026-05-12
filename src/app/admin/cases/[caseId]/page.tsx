import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClipboardPenLine, MessageSquare, UserRound, Wrench } from "lucide-react";
import { getAdminCase } from "@/lib/admin/cases";
import { MechanicMessageForm } from "@/components/mechanic-message-form";
import { requireAdminUser } from "@/lib/admin/auth";
import { AdminGateMessage } from "@/components/admin-gate-message";

export const dynamic = "force-dynamic";

function badgeText(value: string | null | undefined) {
  return value ? value.replaceAll("_", " ") : "not set";
}

export default async function AdminCaseDetailPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const admin = await requireAdminUser();
  if (!admin.allowed) return <AdminGateMessage reason={admin.reason} />;

  const { caseId } = await params;
  const { caseRecord, messages, outcomes, error } = await getAdminCase(caseId);

  if (!caseRecord && !error) notFound();

  return (
    <main className="min-h-screen bg-[#070808] px-4 py-4 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="mb-5 flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
          <ArrowLeft size={18} />
          Mechanic queue
        </Link>

        {error && (
          <div className="mb-5 rounded-md border border-red-900 bg-red-950/40 p-4 text-sm text-red-100">
            {error}
          </div>
        )}

        {caseRecord && (
          <>
            <section className="rounded-lg border border-stone-800 bg-[#101211] p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-500">Case Detail</p>
              <h1 className="mt-2 text-2xl font-semibold">{caseRecord.symptom_summary || "No summary yet"}</h1>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md border border-stone-700 px-2 py-1 text-stone-400">
                  {badgeText(caseRecord.system_category)}
                </span>
                <span className="rounded-md border border-stone-700 px-2 py-1 text-stone-400">
                  {badgeText(caseRecord.status)}
                </span>
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-200">
                  {badgeText(caseRecord.safety_label)}
                </span>
                {caseRecord.escalation_recommended && (
                  <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-1 text-red-200">
                    mechanic review recommended
                  </span>
                )}
              </div>
            </section>

            <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_280px]">
              <div className="rounded-lg border border-stone-800 bg-[#101211] p-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <MessageSquare size={20} />
                  <h2 className="font-semibold">Conversation</h2>
                </div>
                <div className="mt-4 space-y-3">
                  {messages.length ? (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${
                          message.author_type === "user" ? "justify-end" : "justify-start"
                        }`}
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
                              : "border border-stone-800 bg-[#171918] text-stone-200"
                          }`}
                        >
                          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] opacity-60">
                            {message.author_name || message.author_type}
                          </p>
                          {message.content}
                        </div>
                        {message.author_type === "user" && (
                          <div className="mt-1 h-8 w-8 rounded-md border border-stone-700 bg-stone-900 p-1.5 text-stone-300">
                            <UserRound size={18} />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="rounded-md border border-stone-800 bg-black/20 p-4 text-sm text-stone-500">
                      No messages saved for this case yet.
                    </p>
                  )}
                </div>
              </div>

              <aside className="rounded-lg border border-stone-800 bg-[#101211] p-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <ClipboardPenLine size={20} />
                  <h2 className="font-semibold">Mechanic Action</h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-stone-300">
                  Send a first-name mechanic reply into this case. The case will move to
                  mechanic joined after you send.
                </p>
                <MechanicMessageForm caseId={caseRecord.id} />

                <div className="mt-6 border-t border-stone-800 pt-5">
                  <h2 className="font-semibold text-stone-100">Outcome Notes</h2>
                  <div className="mt-3 space-y-3">
                    {outcomes.length ? (
                      outcomes.map((outcome) => (
                        <div key={outcome.id} className="rounded-md border border-stone-800 bg-black/20 p-3">
                          <p className="text-sm leading-6 text-stone-200">{outcome.user_note}</p>
                          <div className="mt-3 space-y-1 text-xs text-stone-500">
                            <p>Cause: {outcome.extracted_cause || "not extracted"}</p>
                            <p>Fix: {outcome.extracted_fix || "not extracted"}</p>
                            <p>Temporary/permanent: {outcome.temporary_or_permanent || "unknown"}</p>
                            <p>Recurring: {outcome.recurrence_flag ? "yes" : "no/unknown"}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-md border border-stone-800 bg-black/20 p-3 text-sm text-stone-500">
                        No outcome note yet.
                      </p>
                    )}
                  </div>
                </div>
              </aside>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
