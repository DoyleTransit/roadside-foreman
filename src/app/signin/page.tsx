"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setIsLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    window.location.href = "/admin";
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
            <LogIn />
            <div>
              <p className="text-xs uppercase tracking-[0.2em]">Sign In</p>
              <h1 className="text-2xl font-semibold text-stone-50">Get back into Roadside Foreman.</h1>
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
                className="mt-2 w-full rounded-md border border-stone-700 bg-black/30 px-3 py-3 text-stone-100 outline-none focus:border-amber-500"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-md bg-amber-500 px-4 py-3 font-bold text-black transition hover:bg-amber-400 disabled:opacity-60"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-4 text-sm text-stone-400">
            Need an account?{" "}
            <Link href="/signup" className="font-semibold text-amber-300 underline">
              Create one
            </Link>
          </p>

          {message && (
            <div className="mt-4 rounded-md border border-red-900 bg-red-950/40 p-3 text-sm text-red-100">
              {message}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
