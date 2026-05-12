import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";
import { extractOutcome } from "@/lib/diagnostics/outcome";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ caseId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { caseId } = await context.params;
  const body = (await request.json()) as {
    guestSessionId?: string;
    note?: string;
  };

  const note = body.note?.trim() ?? "";
  if (!note) {
    return Response.json({ error: "Outcome note is required." }, { status: 400 });
  }

  if (note.length > 1600) {
    return Response.json(
      { error: "Keep the outcome note shorter for now. One messy paragraph is perfect." },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return Response.json({ error: "Supabase service key missing." }, { status: 503 });
  }

  const { data: caseRecord, error: caseError } = await supabase
    .from("cases")
    .select("id,guest_session_id,user_id")
    .eq("id", caseId)
    .single();

  if (caseError || !caseRecord) {
    return Response.json({ error: "Case not found." }, { status: 404 });
  }

  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();
  const hasGuestAccess = Boolean(
    caseRecord.guest_session_id &&
      body.guestSessionId &&
      caseRecord.guest_session_id === body.guestSessionId,
  );
  const hasUserAccess = Boolean(caseRecord.user_id && user?.id === caseRecord.user_id);

  if (!hasGuestAccess && !hasUserAccess) {
    return Response.json({ error: "You do not have access to this case." }, { status: 403 });
  }

  const extracted = extractOutcome(note);
  const { data: outcome, error: outcomeError } = await supabase
    .from("case_outcomes")
    .insert({
      case_id: caseId,
      user_note: note,
      extracted_cause: extracted.extractedCause,
      extracted_fix: extracted.extractedFix,
      temporary_or_permanent: extracted.temporaryOrPermanent,
      recurrence_flag: extracted.recurrenceFlag,
    })
    .select("id,user_note,extracted_cause,extracted_fix,temporary_or_permanent,recurrence_flag,created_at")
    .single();

  if (outcomeError) {
    return Response.json({ error: outcomeError.message }, { status: 500 });
  }

  await supabase
    .from("cases")
    .update({
      status: "resolved_by_user",
      updated_at: new Date().toISOString(),
    })
    .eq("id", caseId);

  return Response.json({ outcome });
}
