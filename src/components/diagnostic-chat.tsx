"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, Save, Send, ShieldAlert, UserRound, Wrench } from "lucide-react";
import { OutcomeNoteForm } from "@/components/outcome-note-form";

type ChatMessage = {
  id?: string;
  role: "user" | "assistant" | "mechanic";
  authorName?: string | null;
  content: string;
};

type SavedCaseMessage = {
  id: string;
  author_type: "user" | "assistant" | "mechanic" | "admin";
  author_name: string | null;
  content: string;
  created_at: string;
};

const starterPrompts = [
  "Air dryer keeps purging and it will not build past 95 PSI.",
  "Trailer marker lights are out but brake lights work.",
  "Click but no crank after my shift.",
];

export function DiagnosticChat() {
  const [guestSessionId] = useState(() => {
    if (typeof window === "undefined") return "";

    const existing = window.localStorage.getItem("roadside_foreman_guest_session");
    const next = existing || crypto.randomUUID();
    window.localStorage.setItem("roadside_foreman_guest_session", next);
    return next;
  });
  const [caseId, setCaseId] = useState<string | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    return window.localStorage.getItem("roadside_foreman_active_case") || undefined;
  });
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Tell me what the truck is doing in plain English. I’ll help narrow it down and I’ll ask for truck details only when they matter.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [remainingReplies, setRemainingReplies] = useState(4);
  const [escalationRecommended, setEscalationRecommended] = useState(false);
  const [safetyLabel, setSafetyLabel] = useState<string | undefined>();
  const [saved, setSaved] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    async function loadAuthState() {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setSignedIn(Boolean(user));
      } catch {
        setSignedIn(false);
      }
    }

    loadAuthState();
  }, []);

  useEffect(() => {
    if (!caseId || !guestSessionId) return;

    let cancelled = false;

    async function loadMessages() {
      try {
        const response = await fetch(
          `/api/cases/${caseId}/messages?guestSessionId=${encodeURIComponent(guestSessionId)}`,
        );

        if (!response.ok) return;

        const data = (await response.json()) as {
          case?: {
            safetyLabel?: string;
            escalationRecommended?: boolean;
          };
          messages?: SavedCaseMessage[];
        };

        if (cancelled || !data.messages?.length) return;

        setMessages(
          data.messages.map((message) => ({
            id: message.id,
            role: message.author_type === "mechanic" || message.author_type === "admin" ? "mechanic" : message.author_type,
            authorName: message.author_name,
            content: message.content,
          })),
        );
        setSaved(true);
        setSafetyLabel(data.case?.safetyLabel);
        setEscalationRecommended(Boolean(data.case?.escalationRecommended));
      } catch {
        // Keep local chat usable even if the saved case fetch is unavailable.
      }
    }

    loadMessages();
    const interval = window.setInterval(loadMessages, 8000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [caseId, guestSessionId]);

  const guestRepliesLeft = useMemo(
    () => remainingReplies,
    [remainingReplies],
  );

  async function sendMessage(event?: FormEvent<HTMLFormElement>, prompt?: string) {
    event?.preventDefault();
    const text = (prompt ?? input).trim();
    if (!text || isLoading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          guestSessionId,
          caseId,
          signedIn,
        }),
      });

      const data = (await response.json()) as {
        reply: string;
        caseId?: string;
        remaining?: number;
        rateLimited?: boolean;
        saved?: boolean;
        safetyLabel?: string;
        escalationRecommended?: boolean;
      };

      if (!response.ok && !data.reply) {
        throw new Error("The Foreman could not answer right now.");
      }

      if (typeof data.remaining === "number") setRemainingReplies(data.remaining);
      if (data.caseId) {
        setCaseId(data.caseId);
        window.localStorage.setItem("roadside_foreman_active_case", data.caseId);
      }
      setSaved(Boolean(data.saved));
      setSafetyLabel(data.safetyLabel);
      setEscalationRecommended(Boolean(data.escalationRecommended));
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#070808] text-stone-100">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
        <header className="flex items-center justify-between border-b border-stone-800 pb-4">
          <Link href="/" className="flex items-center gap-2 text-sm text-stone-400 hover:text-stone-100">
            <ArrowLeft size={18} />
            Toolbox
          </Link>
          <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300">
            Guest replies left: {guestRepliesLeft}
          </div>
        </header>

        <section className="grid flex-1 gap-4 py-4 lg:grid-cols-[1fr_280px]">
          <div className="flex min-h-[72vh] flex-col rounded-lg border border-stone-800 bg-[#101211]">
            <div className="border-b border-stone-800 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-500">Start Diagnosis</p>
              <h1 className="mt-1 text-xl font-semibold">What is the truck doing?</h1>
              {(caseId || safetyLabel) && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {caseId && (
                    <span className="rounded-md border border-stone-700 bg-black/30 px-2 py-1 text-stone-400">
                      Case started
                    </span>
                  )}
                  {safetyLabel && (
                    <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-200">
                      {safetyLabel.replaceAll("_", " ")}
                    </span>
                  )}
                  {saved && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-emerald-200">
                      <Save size={13} />
                      saved
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.role !== "user" && (
                    <div className="mt-1 h-8 w-8 rounded-md border border-stone-700 bg-stone-900 p-1.5 text-amber-400">
                      <Wrench size={18} />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-lg px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-amber-500 text-black"
                        : message.role === "mechanic"
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-50"
                        : "border border-stone-800 bg-[#171918] text-stone-200"
                    }`}
                  >
                    {message.role === "mechanic" && (
                      <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300/80">
                        {message.authorName || "Mechanic"}
                      </p>
                    )}
                    {message.content}
                  </div>
                  {message.role === "user" && (
                    <div className="mt-1 h-8 w-8 rounded-md border border-stone-700 bg-stone-900 p-1.5 text-stone-300">
                      <UserRound size={18} />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="text-sm text-stone-500">Foreman is sorting through the clues...</div>
              )}
              {error && <div className="rounded-md border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{error}</div>}
              {escalationRecommended && (
                <div className="flex gap-3 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm leading-6 text-amber-100">
                  <AlertTriangle size={18} className="mt-1 shrink-0" />
                  <p>
                    This case is internally flagged for mechanic eyes. Early access lets us jump in free
                    when someone is available.
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={sendMessage} className="border-t border-stone-800 p-3">
              {remainingReplies <= 1 && (
                <div className="mb-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-100">
                  {signedIn ? (
                    "This case is tied to your account and will show up in Saved Cases."
                  ) : (
                    <>
                      Create a free account soon to save this case and keep the full history.{" "}
                      <Link href="/signup" className="font-bold underline">
                        Sign up
                      </Link>
                    </>
                  )}
                </div>
              )}
              <div className="flex gap-2">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Example: Air builds to 90 then dryer dumps every 20 seconds..."
                  className="min-h-12 flex-1 resize-none rounded-md border border-stone-700 bg-[#070808] px-3 py-3 text-sm text-stone-100 outline-none placeholder:text-stone-600 focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex min-h-12 w-14 items-center justify-center rounded-md bg-amber-500 text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </div>

          <aside className="space-y-4">
            <OutcomeNoteForm
              caseId={caseId}
              guestSessionId={guestSessionId}
              onSaved={() => setSaved(true)}
            />

            <div className="rounded-lg border border-stone-800 bg-[#101211] p-4">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldAlert size={19} />
                <h2 className="font-semibold">Safety stance</h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-stone-300">
                The Foreman avoids clearing a truck as safe. Brake, steering, tire,
                wheel-end, air, fire, and overheating issues may get flagged for a mechanic.
              </p>
            </div>

            <div className="rounded-lg border border-stone-800 bg-[#101211] p-4">
              <h2 className="font-semibold">Try a real-world problem</h2>
              <div className="mt-3 space-y-2">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(undefined, prompt)}
                    className="w-full rounded-md border border-stone-800 bg-[#171918] p-3 text-left text-sm leading-5 text-stone-300 transition hover:border-stone-600"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
