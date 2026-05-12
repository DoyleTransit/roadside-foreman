"use client";

import { useActionState, useRef } from "react";
import { Send } from "lucide-react";
import { sendMechanicMessage } from "@/app/admin/cases/[caseId]/actions";

type FormState = {
  ok: boolean;
  message: string;
};

const initialState: FormState = {
  ok: false,
  message: "",
};

export function MechanicMessageForm({ caseId }: { caseId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    async (_previousState: FormState, formData: FormData) => {
      const result = await sendMechanicMessage(caseId, formData);
      if (result.ok) formRef.current?.reset();
      return result;
    },
    initialState,
  );

  return (
    <form ref={formRef} action={formAction} className="mt-4 space-y-3">
      <label className="block text-sm">
        <span className="text-stone-400">Mechanic name</span>
        <input
          name="authorName"
          defaultValue="Nick"
          className="mt-2 w-full rounded-md border border-stone-700 bg-black/30 px-3 py-2 text-stone-100 outline-none focus:border-amber-500"
        />
      </label>

      <label className="block text-sm">
        <span className="text-stone-400">Message to user</span>
        <textarea
          name="content"
          required
          rows={5}
          placeholder="Example: I would slow down here. Before you chase the dryer, check whether air is dumping from the purge valve the whole time..."
          className="mt-2 w-full resize-none rounded-md border border-stone-700 bg-black/30 px-3 py-3 text-stone-100 outline-none placeholder:text-stone-600 focus:border-amber-500"
        />
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-3 text-sm font-bold text-black transition hover:bg-amber-400 disabled:opacity-60"
      >
        <Send size={17} />
        {isPending ? "Sending..." : "Send mechanic message"}
      </button>

      {state.message && (
        <p
          className={`rounded-md border p-3 text-sm ${
            state.ok
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
              : "border-red-900 bg-red-950/40 text-red-100"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
