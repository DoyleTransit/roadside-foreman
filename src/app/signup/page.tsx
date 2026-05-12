"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!accepted) {
      setMessage("Accept the diagnostic guidance terms before creating an account.");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/diagnose`,
        data: {
          accepted_terms_version: "roadside-foreman-v1",
          accepted_terms_at: new Date().toISOString(),
        },
      },
    });

    setIsLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    const activeCase = window.localStorage.getItem("roadside_foreman_active_case");
    const guestSession = window.localStorage.getItem("roadside_foreman_guest_session");

    if (activeCase && guestSession) {
      await fetch("/api/auth/claim-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: activeCase,
          guestSessionId: guestSession,
          acceptedTermsVersion: "roadside-foreman-v1",
        }),
      });
    }

    setMessage("Account started. Check your email if Supabase asks for confirmation. Your active case will be saved to this account after sign-in.");
  }

  return (
    <main className="min-h-screen bg-[#070808] px-4 py-4 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-lg">
        <Link href="/" className="mb-5 flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
          <ArrowLeft size={18} />
          Toolbox
        </Link>

        <section className="rounded-lg border border-stone-800 bg-[#101211] p-5">
          <div className="flex items-center gap-3 text-amber-400">
            <ShieldCheck />
            <div>
              <p className="text-xs uppercase tracking-[0.2em]">Free Account</p>
              <h1 className="text-2xl font-semibold text-stone-50">Save cases and unlock the full toolbox.</h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm">
              <span className="text-stone-300">Email</span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                required
                className="mt-2 w-full rounded-md border border-stone-700 bg-black/30 px-3 py-3 text-stone-100 outline-none focus:border-amber-500"
              />
            </label>

            <label className="block text-sm">
              <span className="text-stone-300">Password</span>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                required
                minLength={8}
                className="mt-2 w-full rounded-md border border-stone-700 bg-black/30 px-3 py-3 text-stone-100 outline-none focus:border-amber-500"
              />
            </label>

            <label className="flex gap-3 rounded-md border border-stone-800 bg-[#171918] p-3 text-sm leading-6 text-stone-300">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                I understand Roadside Foreman provides diagnostic guidance only, does not certify
                a truck is safe or legal to operate, and does not replace hands-on inspection by a
                qualified mechanic.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-md bg-amber-500 px-4 py-3 font-bold text-black transition hover:bg-amber-400 disabled:opacity-60"
            >
              {isLoading ? "Starting account..." : "Create free account"}
            </button>
          </form>

          {message && (
            <div className="mt-4 rounded-md border border-stone-700 bg-black/30 p-3 text-sm text-stone-300">
              {message}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
