import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ caseId: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { caseId } = await context.params;
  const { searchParams } = new URL(request.url);
  const guestSessionId = searchParams.get("guestSessionId") ?? "";

  const supabase = createServiceClient();
  if (!supabase) {
    return Response.json({ error: "Supabase service key missing." }, { status: 503 });
  }

  const { data: caseRecord, error: caseError } = await supabase
    .from("cases")
    .select("id,guest_session_id,user_id,status,safety_label,escalation_recommended")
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
    caseRecord.guest_session_id && guestSessionId && caseRecord.guest_session_id === guestSessionId,
  );
  const hasUserAccess = Boolean(caseRecord.user_id && user?.id === caseRecord.user_id);

  if (!hasGuestAccess && !hasUserAccess) {
    return Response.json({ error: "You do not have access to this case." }, { status: 403 });
  }

  const { data: messages, error: messageError } = await supabase
    .from("case_messages")
    .select("id,author_type,author_name,content,created_at")
    .eq("case_id", caseId)
    .order("created_at", { ascending: true });

  if (messageError) {
    return Response.json({ error: messageError.message }, { status: 500 });
  }

  return Response.json({
    case: {
      id: caseRecord.id,
      status: caseRecord.status,
      safetyLabel: caseRecord.safety_label,
      escalationRecommended: caseRecord.escalation_recommended,
    },
    messages: messages ?? [],
  });
}
