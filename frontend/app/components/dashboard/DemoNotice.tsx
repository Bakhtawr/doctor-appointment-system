"use client";

import { useEffect, useState } from "react";
import { Eye, Lock, X } from "lucide-react";
import { DEMO_BLOCKED_EVENT } from "../../lib/auth";

/** Banner shown while signed in with the read-only demo account, plus a toast when a change is refused. */
export default function DemoNotice() {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onBlocked = (e: Event) => {
      const msg = (e as CustomEvent<string | undefined>).detail;
      setToast(msg || "This is a demo account, so changes are switched off.");
      clearTimeout(timer);
      timer = setTimeout(() => setToast(null), 4500);
    };
    window.addEventListener(DEMO_BLOCKED_EVENT, onBlocked);
    return () => {
      window.removeEventListener(DEMO_BLOCKED_EVENT, onBlocked);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <div className="mx-auto mb-6 flex max-w-6xl items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white/80 sm:px-5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-ink">
          <Eye size={16} />
        </span>
        <p>
          <span className="font-semibold text-white">Demo mode.</span> You&apos;re viewing sample data with a read-only account. Feel free to explore every
          screen; adding, editing and deleting are switched off.
        </p>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-5 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-lift">
          <Lock size={18} className="mt-0.5 shrink-0 text-lime-300" />
          <p className="flex-1">{toast}</p>
          <button onClick={() => setToast(null)} className="rounded-lg p-0.5 text-white/60 hover:text-white" aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
