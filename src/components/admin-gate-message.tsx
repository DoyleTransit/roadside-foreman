import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export function AdminGateMessage({ reason }: { reason: string }) {
  const signedOut = reason === "not_signed_in";

  return (
    <main className="min-h-screen bg-[#070808] px-4 py-6 text-stone-100 sm:px-6">
      <div className="mx-auto max-w-lg rounded-lg border border-stone-800 bg-[#101211] p-6">
        <LockKeyhole className="text-amber-400" />
        <h1 className="mt-4 text-2xl font-semibold">
          {signedOut ? "Sign in required" : "Admin access required"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-stone-300">
          {signedOut
            ? "Mechanic queue access is limited to signed-in Roadside Foreman mechanics."
            : "This area is limited to mechanics and admins. Ask an owner to upgrade your profile role."}
        </p>
        <Link
          href={signedOut ? "/signin" : "/"}
          className="mt-5 inline-block rounded-md bg-amber-500 px-4 py-3 text-sm font-bold text-black"
        >
          {signedOut ? "Sign in" : "Back to toolbox"}
        </Link>
      </div>
    </main>
  );
}
