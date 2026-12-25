"use client";

import { Download, LogOut, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { emptyKitchen } from "@/lib/kitchen";
import { getKitchen, setKitchen, useKitchen, useReady } from "@/lib/store";
import { deleteAccount, signIn, signOut, syncNow, useSync } from "@/lib/sync";
import { toast } from "./toast";

const STATUS = { checking: "Checking", syncing: "Saving changes", synced: "Everything is saved", offline: "Not saved yet. We will retry when you are back online.", "signed-out": "", unavailable: "" };

export function AccountView() {
  const ready = useReady();
  const { status, user } = useSync();
  const kitchen = useKitchen();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signInFailed = ready && !user && new URLSearchParams(location.search).get("signin") === "failed";
  const confirm = useRef<HTMLDialogElement>(null);
  if (!ready) return <div className="min-h-[50vh]" aria-busy="true" />;

  async function run(task: () => Promise<string | null>, success?: string) {
    setBusy(true);
    setError(null);
    const problem = await task().catch(() => "Something went wrong. Please try again.");
    setBusy(false);
    if (problem) setError(problem);
    else if (success) toast(success);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(getKitchen(), null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "bachatrasoi-data.json" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const totals = [
    ["In your kitchen", Object.keys(kitchen.pantry).length],
    ["Saved recipes", Object.keys(kitchen.favorites).length],
    ["Planned meals", Object.keys(kitchen.plan).length],
    ["Cooked", Object.keys(kitchen.cooked).length],
  ] as const;

  return (
    <div className="max-w-2xl space-y-6">
      <section className="panel p-6 md:p-8">
        {user ? (
          <>
            <h2 className="text-2xl">Namaste, {user.name.split(" ")[0]}</h2>
            <p className="mt-1 break-words text-mute">{user.email}</p>
            <p role="status" className="mt-4 font-medium">{STATUS[status]}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button className="btn btn-line" disabled={busy} onClick={() => syncNow()}><RefreshCw size={17} aria-hidden /> Sync now</button>
              <button className="btn btn-line" disabled={busy} onClick={() => run(signOut, "Signed out. This browser is cleared.")}><LogOut size={17} aria-hidden /> Sign out</button>
            </div>
          </>
        ) : status === "checking" ? (
          <p role="status">Checking your account</p>
        ) : status === "signed-out" ? (
          <>
            <h2 className="text-2xl">Keep your kitchen on every device</h2>
            <p className="mt-2 text-mute">Sign in and what is on this browser moves with you. Everything also works without an account.</p>
            <button className="btn btn-main mt-5" disabled={busy} onClick={() => run(signIn)}>Continue with Google</button>
          </>
        ) : (
          <>
            <h2 className="text-2xl">Saved on this device</h2>
            <p className="mt-2 text-mute">{status === "offline" ? "We could not reach the server, so sign-in is unavailable for now." : "Sign-in is not switched on yet."} Your kitchen, plan and favorites are kept in this browser. Clearing browser data removes them.</p>
            {status === "offline" && <button className="btn btn-line mt-5" onClick={() => syncNow()}><RefreshCw size={17} aria-hidden /> Try again</button>}
          </>
        )}
        {(error || signInFailed) && <p role="alert" className="mt-4 rounded-2xl bg-chilli-soft p-4 text-chilli">{error ?? "Sign-in was not completed. Please try again."}</p>}
      </section>

      <section className="panel p-6 md:p-8">
        <h2 className="text-2xl">Your data</h2>
        <dl className="mt-3 divide-y divide-line">
          {totals.map(([label, n]) => <div key={label} className="flex justify-between py-2.5"><dt>{label}</dt><dd className="font-semibold tabular-nums">{n}</dd></div>)}
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          <button className="btn btn-line" onClick={download}><Download size={17} aria-hidden /> Download my data</button>
          <button className="btn text-chilli underline underline-offset-4" onClick={() => confirm.current?.showModal()}>{user ? "Delete my account" : "Delete everything"}</button>
        </div>
        <p className="mt-4 text-mute">See how we handle it in the <Link className="font-semibold text-baingan underline underline-offset-4" href="/privacy">privacy page</Link>.</p>
      </section>

      <dialog ref={confirm} aria-label="Confirm deletion" className="w-[min(28rem,94vw)] rounded-card bg-card p-6 text-ink">
        <h2 className="text-2xl">{user ? "Delete your account?" : "Delete everything on this device?"}</h2>
        <p className="mt-2 text-mute">Your kitchen, favorites, plan and history will be removed{user ? " from our database and this browser" : ""}. This cannot be undone.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button className="btn btn-line" onClick={() => confirm.current?.close()}>Keep it</button>
          <button
            className="btn bg-chilli text-white"
            onClick={() => {
              confirm.current?.close();
              if (user) run(deleteAccount, "Your account is deleted");
              else {
                setKitchen(emptyKitchen);
                toast("Everything is deleted");
              }
            }}
          >
            Delete
          </button>
        </div>
      </dialog>
    </div>
  );
}
