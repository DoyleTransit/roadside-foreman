import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock, Radio } from "lucide-react";
import type { AdminCase } from "@/lib/admin/cases";

function formatRelativeTime(value: string | null) {
  if (!value) return "No activity yet";

  const date = new Date(value);
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  return date.toLocaleDateString();
}

export function AdminCaseCard({ caseRecord }: { caseRecord: AdminCase }) {
  const urgent = caseRecord.escalation_recommended || caseRecord.mechanic_flagged;

  return (
    <Link
      href={`/admin/cases/${caseRecord.id}`}
      className="group block rounded-md border border-stone-800 bg-[#171918] p-4 transition hover:border-stone-600"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-md border border-stone-700 px-2 py-1 text-stone-400">
              {caseRecord.system_category ?? "uncategorized"}
            </span>
            {caseRecord.safety_label && (
              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-200">
                {caseRecord.safety_label.replaceAll("_", " ")}
              </span>
            )}
          </div>
          <h2 className="mt-3 line-clamp-2 text-sm font-semibold leading-6 text-stone-100">
            {caseRecord.symptom_summary || "No symptom summary yet"}
          </h2>
        </div>
        <ArrowRight size={18} className="mt-1 shrink-0 text-stone-600 transition group-hover:translate-x-1" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-stone-500">
        <span className="inline-flex items-center gap-1">
          <Clock size={14} />
          {formatRelativeTime(caseRecord.last_user_activity_at ?? caseRecord.updated_at)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Radio size={14} />
          {caseRecord.status.replaceAll("_", " ")}
        </span>
        {urgent && (
          <span className="inline-flex items-center gap-1 text-amber-300">
            <AlertTriangle size={14} />
            mechanic eyes
          </span>
        )}
      </div>
    </Link>
  );
}
