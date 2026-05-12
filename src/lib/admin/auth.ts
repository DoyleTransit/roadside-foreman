import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export type AdminRole = "mechanic" | "admin" | "owner";

const allowedRoles = new Set<string>(["mechanic", "admin", "owner"]);

export async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, allowed: false, reason: "not_signed_in" as const };
  }

  const service = createServiceClient();
  if (!service) {
    return { user, profile: null, allowed: false, reason: "service_missing" as const };
  }

  const { data: profile, error } = await service
    .from("profiles")
    .select("id,display_name,role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return { user, profile: null, allowed: false, reason: "profile_error" as const };
  }

  const allowed = profile ? allowedRoles.has(profile.role) : false;

  return {
    user,
    profile: profile as { id: string; display_name: string | null; role: string } | null,
    allowed,
    reason: allowed ? ("allowed" as const) : ("forbidden" as const),
  };
}

export async function requireAdminUser() {
  const result = await getAdminUser();

  if (!result.allowed) {
    return result;
  }

  return result;
}

