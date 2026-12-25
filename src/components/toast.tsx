"use client";

import { useSyncExternalStore } from "react";

type Toast = { id: number; text: string; undo?: () => void } | null;
let current: Toast = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: Toast) {
  current = next;
  listeners.forEach((l) => l());
}

export function toast(text: string, undo?: () => void) {
  clearTimeout(timer);
  set({ id: Date.now(), text, undo });
  timer = setTimeout(() => set(null), undo ? 7000 : 3500);
}

export function Toaster() {
  const t = useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => current, () => null);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8">
      {t && (
        <div key={t.id} className="toast-in pointer-events-auto flex items-center gap-4 rounded-full bg-ink py-2 pr-2 pl-5 text-white shadow-lift">
          <span className="py-1.5 pr-3">{t.text}</span>
          {t.undo && (
            <button
              className="min-h-11 rounded-full bg-white/15 px-4 font-semibold text-haldi hover:bg-white/25"
              onClick={() => {
                t.undo?.();
                set(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
