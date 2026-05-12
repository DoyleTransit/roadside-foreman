import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function AuthStatus() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/signin"
          className="rounded-md border border-stone-700 px-3 py-2 text-sm font-bold text-stone-200 transition hover:border-stone-500"
        >
          Sign in
        </Link>
        <Link
          href="/signup"
          className="rounded-md border border-stone-700 px-3 py-2 text-sm font-bold text-stone-200 transition hover:border-stone-500"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-[180px] truncate text-sm text-stone-400 sm:inline">
        {user.email}
      </span>
      <form action="/auth/signout" method="post">
        <button className="rounded-md border border-stone-700 px-3 py-2 text-sm font-bold text-stone-200 transition hover:border-stone-500">
          Sign out
        </button>
      </form>
    </div>
  );
}
