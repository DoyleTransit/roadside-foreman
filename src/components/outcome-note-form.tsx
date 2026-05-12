"use client";

import { FormEvent, useState } from "react";
import { ClipboardCheck } from "lucide-react";

type OutcomeNoteFormProps = {
  caseId?: string;
  guestSessionId: string;
  onSaved?: () => void;
};

export function OutcomeNoteForm({ caseId, guestSessionId, onSaved }: OutcomeNoteFormProps) {
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function submitOutcome(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!caseId || !note.trim()) return;

    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch(`/api/cases/${caseId}/outcome`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestSessionId, note }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save outcome.");

      setSaved(true);
      setNote("");
      setMessage("Outcome saved. This is the stuff that makes the Foreman smarter.");
      onSaved?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save outcome.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!caseId) return null;

  return (
    <form onSubmit={submitOutcome} className="rounded-lg border border-stone-800 bg-[#101211] p-4">
      <div className="flex items-center gap-2 text-amber-400">
        <ClipboardCheck size={19} />
        <h2 className="font-semibold">What fixed it?</h2>
      </div>
      <p className="mt-2 text-sm leading-6 text-stone-400">
        Messy notes are fine. One sentence is better than nothing.
      </p>
      <textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        rows={4}
        placeholder="Example: ended up being a bad ground by the left rear frame, cleaned it and marker lights came back"
        className="mt-3 w-full resize-none rounded-md border border-stone-700 bg-black/30 px-3 py-3 text-sm text-stone-100 outline-none placeholder:text-stone-600 focus:border-amber-500"
      />
      <button
        type="submit"
        disabled={isLoading || !note.trim()}
        className="mt-3 w-full rounded-md bg-amber-500 px-3 py-3 text-sm font-bold text-black transition hover:bg-amber-400 disabled:opacity-60"
      >
        {isLoading ? "Saving..." : saved ? "Save another note" : "Save outcome"}
      </button>
      {message && (
        <p
          className={`mt-3 rounded-md border p-3 text-sm ${
            saved ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100" : "border-red-900 bg-red-950/40 text-red-100"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
