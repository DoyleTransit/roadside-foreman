import Link from "next/link";
import { ArrowLeft, AlertTriangle, Radio } from "lucide-react";
import { getAdminCases } from "@/lib/admin/cases";
import { AdminCaseCard } from "@/components/admin-case-card";
import { requireAdminUser } from "@/lib/admin/auth";
import { AdminGateMessage } from "@/components/admin-gate-message";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdminUser();
  if (!admin.allowed) return <AdminGateMessage reason={admin.reason} />;

  const { cases, error } = await getAdminCases();
  const activeNow = cases.filter((caseRecord) => caseRecord.status === "active").slice(0, 20);
  const waitingForReview = cases
    .filter((caseRecord) => caseRecord.escalation_recommended || caseRecord.mechanic_flagged)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(0, 20);

  return (
    <main className="min-h-screen bg-[#070808] px-4 py-4 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="mb-5 flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
          <ArrowLeft size={18} />
          Toolbox
        </Link>
        <header className="border-b border-stone-800 pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500">Mechanic Queue</p>
          <h1 className="mt-1 text-2xl font-semibold">Jump in while the user is still there.</h1>
          <p className="mt-2 text-sm text-stone-400">
            Real saved cases from Supabase. Early access cases can be reviewed free when you are around.
          </p>
          <p className="mt-2 text-xs text-stone-500">
            Signed in as {admin.profile?.display_name || admin.user?.email} · {admin.profile?.role}
          </p>
        </header>

        {error && (
          <div className="mt-5 rounded-md border border-red-900 bg-red-950/40 p-4 text-sm text-red-100">
            {error}
          </div>
        )}

        <section className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-stone-800 bg-[#101211] p-4">
            <div className="flex items-center gap-2 text-amber-400">
              <Radio size={20} />
              <h2 className="font-semibold">Active Now</h2>
            </div>
            <div className="mt-4 space-y-3">
              {activeNow.length ? (
                activeNow.map((caseRecord) => (
                  <AdminCaseCard key={`active-${caseRecord.id}`} caseRecord={caseRecord} />
                ))
              ) : (
                <p className="rounded-md border border-stone-800 bg-black/20 p-4 text-sm text-stone-500">
                  No active saved cases yet.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-stone-800 bg-[#101211] p-4">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle size={20} />
              <h2 className="font-semibold">Waiting For Review</h2>
            </div>
            <div className="mt-4 space-y-3">
              {waitingForReview.length ? (
                waitingForReview.map((caseRecord) => (
                  <AdminCaseCard key={`review-${caseRecord.id}`} caseRecord={caseRecord} />
                ))
              ) : (
                <p className="rounded-md border border-stone-800 bg-black/20 p-4 text-sm text-stone-500">
                  No mechanic-worthy cases waiting right now.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
