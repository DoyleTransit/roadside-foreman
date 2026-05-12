import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import type { AdminCase, AdminMessage, AdminOutcome } from "@/lib/admin/cases";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function getUserCases() {
  const user = await getCurrentUser();
  if (!user) return { user: null, cases: [] as AdminCase[], error: null };

  const service = createServiceClient();
  if (!service) return { user, cases: [] as AdminCase[], error: "Supabase service key missing." };

  const { data, error } = await service
    .from("cases")
    .select(
      "id,status,system_category,symptom_summary,safety_label,escalation_recommended,mechanic_flagged,guest_session_id,created_at,updated_at,last_user_activity_at",
    )
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) return { user, cases: [] as AdminCase[], error: error.message };

  return { user, cases: (data ?? []) as AdminCase[], error: null };
}

export async function getUserCase(caseId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      caseRecord: null,
      messages: [] as AdminMessage[],
      outcomes: [] as AdminOutcome[],
      error: null,
    };
  }

  const service = createServiceClient();
  if (!service) {
    return {
      user,
      caseRecord: null,
      messages: [] as AdminMessage[],
      outcomes: [] as AdminOutcome[],
      error: "Supabase service key missing.",
    };
  }

  const { data: caseRecord, error: caseError } = await service
    .from("cases")
    .select(
      "id,status,system_category,symptom_summary,safety_label,escalation_recommended,mechanic_flagged,guest_session_id,created_at,updated_at,last_user_activity_at",
    )
    .eq("id", caseId)
    .eq("user_id", user.id)
    .single();

  if (caseError || !caseRecord) {
    return {
      user,
      caseRecord: null,
      messages: [] as AdminMessage[],
      outcomes: [] as AdminOutcome[],
      error: caseError?.message ?? "Case not found.",
    };
  }

  const [{ data: messages }, { data: outcomes }] = await Promise.all([
    service
      .from("case_messages")
      .select("id,author_type,author_name,content,created_at")
      .eq("case_id", caseId)
      .order("created_at", { ascending: true }),
    service
      .from("case_outcomes")
      .select("id,user_note,extracted_cause,extracted_fix,temporary_or_permanent,recurrence_flag,created_at")
      .eq("case_id", caseId)
      .order("created_at", { ascending: false }),
  ]);

  return {
    user,
    caseRecord: caseRecord as AdminCase,
    messages: (messages ?? []) as AdminMessage[],
    outcomes: (outcomes ?? []) as AdminOutcome[],
    error: null,
  };
}

