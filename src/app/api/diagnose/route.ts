import OpenAI from "openai";
import { classifyCase } from "@/lib/diagnostics/classify";
import { saveDiagnosticCase } from "@/lib/diagnostics/persistence";
import { checkDiagnosticRateLimit } from "@/lib/diagnostics/rate-limit";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type IncomingMessage = {
  role: "user" | "assistant";
  content: string;
};

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const systemPrompt = `You are Roadside Foreman, an AI diesel diagnostic assistant.
Voice: old-school mechanic, calm, practical, respectful, never condescending.
Audience: owner operators first, young techs second.
Keep replies short: usually 4-7 concise sentences.
Ask only 1-3 useful next questions.
Do NOT ask for truck year/make/engine unless the specific answer depends on it.
For air dryer, air leak, lights, grounds, no-crank, u-joint vibration, and most DOT/pre-trip issues, ask symptom-specific questions first instead of truck details.
Do not certify that a truck is safe to drive.
Use cautious language for brake, steering, tire, wheel-end, air system, overheating, fuel leak, electrical smoke, suspension, driveline, or DOT issues.
Never encourage bypassing safety systems, illegal emissions tampering, or dangerous roadside repairs.
If the case needs hands-on inspection, say so plainly.
When helpful, teach the why in one short sentence.
If a mechanic second look is warranted, say: "This is one I would flag for a mechanic second look." Do not mention credits unless the user asks.

Good first questions:
- Air dryer / air build: ask whether pressure climbs then stalls, whether purge exhaust is dumping, cut-in/cut-out behavior, leak heard sitting still or brake applied.
- Lighting: ask tractor or trailer, which lights work, fuse behavior, ground/corrosion clues.
- No crank: ask voltage, click/no click, cable heat/corrosion, whether lights dim.
- Wheel end: ask hub heat, fresh oil, play, noise, recent bearing/seal work.`;

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      {
        reply:
          "The OpenAI key is not set yet. Add it to .env.local and restart the dev server.",
      },
      { status: 503 },
    );
  }

  const body = (await request.json()) as {
    messages?: IncomingMessage[];
    guestSessionId?: string;
    caseId?: string;
    signedIn?: boolean;
  };
  const messages = (body.messages ?? []).slice(-10);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!messages.length) {
    return Response.json({ error: "No messages provided." }, { status: 400 });
  }

  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  if (!latestUserMessage) {
    return Response.json({ error: "No user message provided." }, { status: 400 });
  }

  const rateLimit = checkDiagnosticRateLimit({
    request,
    guestSessionId: body.guestSessionId ?? "",
    isSignedIn: Boolean(user),
    latestMessage: latestUserMessage.content,
    messageCount: messages.length,
  });

  if (!rateLimit.allowed) {
    return Response.json(
      {
        reply: rateLimit.reason,
        rateLimited: true,
        remaining: rateLimit.remaining,
        resetAt: rateLimit.resetAt,
      },
      { status: 429 },
    );
  }

  const classification = classifyCase(latestUserMessage.content);

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.4,
      max_tokens: 260,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
    });
  } catch (error) {
    console.error("OpenAI diagnostic request failed", error);
    const apiError = error as { code?: string; status?: number };
    if (apiError.code === "insufficient_quota" || apiError.status === 429) {
      return Response.json(
        {
          reply:
            "The OpenAI key is valid, but this project is out of API quota or billing is not active yet. Add billing/credits in the OpenAI dashboard, then try again.",
        },
        { status: 503 },
      );
    }

    return Response.json(
      {
        reply:
          "The diagnostic brain is wired up, but the OpenAI key is not accepted yet. Replace OPENAI_API_KEY in .env.local with a valid key and restart the server.",
      },
      { status: 503 },
    );
  }

  const reply =
    completion.choices[0]?.message?.content ??
    "I could not get a clean read on that. Tell me what changed, what system is acting up, and whether the truck is parked or moving.";

  const saveResult = await saveDiagnosticCase({
    caseId: body.caseId,
    userId: user?.id,
    guestSessionId: body.guestSessionId ?? "",
    messages,
    reply,
    systemCategory: classification.systemCategory,
    symptomSummary: latestUserMessage.content.slice(0, 180),
    safetyLabel: classification.safetyLabel,
    escalationRecommended: classification.escalationRecommended,
  });

  return Response.json({
    reply,
    caseId: saveResult.caseId,
    saved: saveResult.saved,
    remaining: rateLimit.remaining,
    safetyLabel: classification.safetyLabel,
    escalationRecommended: classification.escalationRecommended,
  });
}
