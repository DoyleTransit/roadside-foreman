import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

export type AdminCase = {
  id: string;
  status: string;
  system_category: string | null;
  symptom_summary: string | null;
  safety_label: string | null;
  escalation_recommended: boolean;
  mechanic_flagged: boolean;
  guest_session_id: string | null;
  created_at: string;
  updated_at: string;
  last_user_activity_at: string | null;
};

export type AdminMessage = {
  id: string;
  author_type: string;
  author_name: string | null;
  content: string;
  created_at: string;
};

export type AdminOutcome = {
  id: string;
  user_note: string;
  extracted_cause: string | null;
  extracted_fix: string | null;
  temporary_or_permanent: string | null;
  recurrence_flag: boolean | null;
  created_at: string;
};

export async function getAdminCases() {
  const supabase = createServiceClient();
  if (!supabase) return { cases: [] as AdminCase[], error: "Supabase service key missing." };

  const { data, error } = await supabase
    .from("cases")
    .select(
      "id,status,system_category,symptom_summary,safety_label,escalation_recommended,mechanic_flagged,guest_session_id,created_at,updated_at,last_user_activity_at",
    )
    .order("last_user_activity_at", { ascending: false, nullsFirst: false })
    .limit(50);

  if (error) return { cases: [] as AdminCase[], error: error.message };

  return { cases: (data ?? []) as AdminCase[], error: null };
}

export async function getAdminCase(caseId: string) {
  const supabase = createServiceClient();
  if (!supabase) {
    return {
      caseRecord: null,
      messages: [] as AdminMessage[],
      error: "Supabase service key missing.",
    };
  }

  const [
    { data: caseRecord, error: caseError },
    { data: messages, error: messageError },
    { data: outcomes, error: outcomeError },
  ] =
    await Promise.all([
      supabase
        .from("cases")
        .select(
          "id,status,system_category,symptom_summary,safety_label,escalation_recommended,mechanic_flagged,guest_session_id,created_at,updated_at,last_user_activity_at",
        )
        .eq("id", caseId)
        .single(),
      supabase
        .from("case_messages")
        .select("id,author_type,author_name,content,created_at")
        .eq("case_id", caseId)
        .order("created_at", { ascending: true }),
      supabase
        .from("case_outcomes")
        .select("id,user_note,extracted_cause,extracted_fix,temporary_or_permanent,recurrence_flag,created_at")
        .eq("case_id", caseId)
        .order("created_at", { ascending: false }),
    ]);

  if (caseError) {
    return {
      caseRecord: null,
      messages: [] as AdminMessage[],
      outcomes: [] as AdminOutcome[],
      error: caseError.message,
    };
  }

  if (messageError || outcomeError) {
    return {
      caseRecord: caseRecord as AdminCase,
      messages: [] as AdminMessage[],
      outcomes: [] as AdminOutcome[],
      error: messageError?.message ?? outcomeError?.message ?? "Could not load case detail.",
    };
  }

  return {
    caseRecord: caseRecord as AdminCase,
    messages: (messages ?? []) as AdminMessage[],
    outcomes: (outcomes ?? []) as AdminOutcome[],
    error: null,
  };
}
