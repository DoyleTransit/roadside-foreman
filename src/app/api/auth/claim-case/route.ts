import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabaseUserClient = await createClient();
  const {
    data: { user },
  } = await supabaseUserClient.auth.getUser();

  if (!user) {
    return Response.json({ error: "Sign in before saving this case to your account." }, { status: 401 });
  }

  const body = (await request.json()) as {
    caseId?: string;
    guestSessionId?: string;
    acceptedTermsVersion?: string;
  };

  const service = createServiceClient();
  if (!service) {
    return Response.json({ error: "Supabase service key missing." }, { status: 503 });
  }

  const displayName =
    typeof user.email === "string" && user.email.includes("@")
      ? user.email.split("@")[0]
      : "Roadside user";

  await service.from("profiles").upsert({
    id: user.id,
    display_name: displayName,
    role: "user",
    accepted_terms_version: body.acceptedTermsVersion ?? "roadside-foreman-v1",
    accepted_terms_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const { data: existingCreditAccount } = await service
    .from("credit_accounts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existingCreditAccount) {
    const { data: creditAccount } = await service
      .from("credit_accounts")
      .insert({
        owner_type: "user",
        user_id: user.id,
        balance: 1,
      })
      .select("id")
      .single();

    if (creditAccount) {
      await service.from("credit_transactions").insert({
        credit_account_id: creditAccount.id,
        amount: 1,
        reason: "signup_bonus",
      });
    }
  }

  if (body.caseId && body.guestSessionId) {
    const { error: caseError } = await service
      .from("cases")
      .update({
        user_id: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.caseId)
      .eq("guest_session_id", body.guestSessionId);

    if (caseError) {
      return Response.json({ error: caseError.message }, { status: 500 });
    }
  }

  return Response.json({ ok: true, userId: user.id });
}

