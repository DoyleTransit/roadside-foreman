"use server";

import { revalidatePath } from "next/cache";
import { createServiceClient } from "@/lib/supabase/service";
import { requireAdminUser } from "@/lib/admin/auth";

export async function sendMechanicMessage(caseId: string, formData: FormData) {
  const admin = await requireAdminUser();
  if (!admin.allowed) {
    return { ok: false, message: "Admin or mechanic access required." };
  }

  const content = String(formData.get("content") ?? "").trim();
  const authorName =
    String(formData.get("authorName") ?? admin.profile?.display_name ?? "Nick").trim() ||
    admin.profile?.display_name ||
    "Nick";

  if (!content) {
    return { ok: false, message: "Write a mechanic note before sending." };
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return { ok: false, message: "Supabase service key missing." };
  }

  const { error: messageError } = await supabase.from("case_messages").insert({
    case_id: caseId,
    author_id: admin.user?.id,
    author_type: "mechanic",
    author_name: authorName,
    content,
  });

  if (messageError) {
    return { ok: false, message: messageError.message };
  }

  const { error: caseError } = await supabase
    .from("cases")
    .update({
      status: "mechanic_joined",
      mechanic_flagged: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", caseId);

  if (caseError) {
    return { ok: false, message: caseError.message };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/cases/${caseId}`);

  return { ok: true, message: "Mechanic message sent." };
}
