import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

type DiagnosticMessage = {
  role: "user" | "assistant";
  content: string;
};

type SaveDiagnosticCaseInput = {
  caseId?: string;
  userId?: string;
  guestSessionId: string;
  messages: DiagnosticMessage[];
  reply: string;
  systemCategory?: string;
  symptomSummary?: string;
  safetyLabel?: string;
  escalationRecommended?: boolean;
};

type CaseMessageRow = {
  case_id: string;
  author_type: "user" | "assistant";
  author_name?: string;
  content: string;
};

export async function saveDiagnosticCase(input: SaveDiagnosticCaseInput) {
  const supabase = createServiceClient();
  if (!supabase) {
    return { saved: false, caseId: input.caseId, reason: "Supabase env missing" };
  }

  try {
    const latestUserMessage = [...input.messages].reverse().find((message) => message.role === "user");
    const caseId = input.caseId || crypto.randomUUID();

    const { error: caseError } = await supabase.from("cases").upsert({
      id: caseId,
      user_id: input.userId,
      guest_session_id: input.guestSessionId,
      status: input.escalationRecommended ? "needs_mechanic_review" : "active",
      system_category: input.systemCategory,
      symptom_summary: input.symptomSummary || latestUserMessage?.content.slice(0, 180),
      safety_label: input.safetyLabel,
      escalation_recommended: Boolean(input.escalationRecommended),
      mechanic_flagged: Boolean(input.escalationRecommended),
      last_user_activity_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (caseError) throw caseError;

    const messageRows: CaseMessageRow[] = [];

    if (latestUserMessage) {
      messageRows.push({
        case_id: caseId,
        author_type: "user",
        content: latestUserMessage.content,
      });
    }

    messageRows.push({
      case_id: caseId,
      author_type: "assistant",
      author_name: "Foreman",
      content: input.reply,
    });

    const { error: messageError } = await supabase.from("case_messages").insert(messageRows);
    if (messageError) throw messageError;

    return { saved: true, caseId };
  } catch (error) {
    console.warn("Could not save diagnostic case yet", error);
    return {
      saved: false,
      caseId: input.caseId,
      reason: error instanceof Error ? error.message : "Unknown save error",
    };
  }
}
