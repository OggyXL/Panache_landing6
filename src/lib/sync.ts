"use client";

import { createAuthClient } from "better-auth/react";
import { useSyncExternalStore } from "react";
import { emptyKitchen, kitchenSchema, mergeKitchens, sameKitchen, type Kitchen } from "./kitchen";
import { getKitchen, hasSavedKitchen, setKitchen, subscribe } from "./store";

export const authClient = createAuthClient();

export type SyncState = {
  status: "checking" | "unavailable" | "signed-out" | "syncing" | "synced" | "offline";
  user: { id: string; name: string; email: string } | null;
};

/** What the server last confirmed. Used to tell which side made a change. */
type Base = { userId: string; version: number; data: Kitchen };
const BASE_KEY = "bachatrasoi:synced";

let state: SyncState = { status: "checking", user: null };
const listeners = new Set<() => void>();
let running: Promise<void> | null = null;
let again = false;
let retry: ReturnType<typeof setTimeout> | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

function setState(next: SyncState) {
  state = next;
  listeners.forEach((l) => l());
}

export function useSync(): SyncState {
  return useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => state, () => state);
}

function readBase(): Base | null {
  try {
    const base = JSON.parse(localStorage.getItem(BASE_KEY) ?? "null") as Base | null;
    // Without a saved kitchen to compare, an empty one would look like "deleted everything".
    return base && hasSavedKitchen() && kitchenSchema.safeParse(base.data).success ? base : null;
  } catch {
    return null;
  }
}

async function syncOnce() {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch("/api/kitchen", { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const remote = await response.json();
    if (!remote.enabled) return setState({ status: "unavailable", user: null });
    if (!remote.user) return setState({ status: "signed-out", user: null });

    let base = readBase();
    if (base && base.userId !== remote.user.id) {
      // Someone else was signed in on this browser. Do not mix the two kitchens.
      setKitchen(emptyKitchen);
      base = null;
    }
    const merged = mergeKitchens(base?.data ?? emptyKitchen, getKitchen(), { ...emptyKitchen, ...remote.data });
    if (!sameKitchen(merged, getKitchen())) setKitchen(merged);

    let version: number = remote.version;
    if (version === 0 || !sameKitchen(merged, remote.data)) {
      const saved = await fetch("/api/kitchen", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ version, data: merged }) });
      if (saved.status === 409) continue;
      if (!saved.ok) throw new Error(String(saved.status));
      version = (await saved.json()).version;
    }
    localStorage.setItem(BASE_KEY, JSON.stringify({ userId: remote.user.id, version, data: merged } satisfies Base));
    // Something changed while we were saving. Go round once more.
    if (!sameKitchen(merged, getKitchen())) again = true;
    return setState({ status: again ? "syncing" : "synced", user: remote.user });
  }
  throw new Error("conflict");
}

export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  clearTimeout(retry);
  running = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
    } catch {
      setState({ ...state, status: "offline" });
      if (state.user) retry = setTimeout(syncNow, 30_000);
    } finally {
      running = null;
    }
  })();
  return running;
}

/** Starts background syncing. Does nothing more after the first check if nobody is signed in. */
export function startSync(): () => void {
  syncNow();
  const stopWatching = subscribe(() => {
    if (!state.user) return;
    const base = readBase();
    if (base && sameKitchen(base.data, getKitchen())) return;
    if (state.status !== "syncing") setState({ ...state, status: "syncing" });
    clearTimeout(timer);
    timer = setTimeout(syncNow, 1500);
  });
  const onVisible = () => {
    if ((state.user || state.status === "offline") && document.visibilityState === "visible") syncNow();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", onVisible);
  return () => {
    stopWatching();
    clearTimeout(timer);
    clearTimeout(retry);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("online", onVisible);
  };
}

export async function signIn(): Promise<string | null> {
  const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/account", errorCallbackURL: "/account?signin=failed" });
  return error ? "Could not start sign-in. Please try again." : null;
}

function forgetDevice() {
  clearTimeout(timer);
  clearTimeout(retry);
  localStorage.removeItem(BASE_KEY);
  setState({ status: "signed-out", user: null });
  setKitchen(emptyKitchen);
}

/** Saves first, then clears this browser so that the next person starts fresh. */
export async function signOut(): Promise<string | null> {
  clearTimeout(timer);
  await syncNow();
  if (state.status !== "synced") return "Your latest changes are not saved yet. Check your connection and try again.";
  const { error } = await authClient.signOut();
  if (error) return "Could not sign out. Please try again.";
  forgetDevice();
  return null;
}

export async function deleteAccount(): Promise<string | null> {
  const { error } = await authClient.deleteUser();
  if (error) return "For safety, sign out and sign in again before deleting your account.";
  forgetDevice();
  return null;
}
