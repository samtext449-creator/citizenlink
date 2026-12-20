"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3 } from "lucide-react";

// Same auth + session logic the dashboard uses:
//  - GET  /api/auth/me       -> current user (401 sends you to /login)
//  - POST /api/auth/refresh  -> keep the session alive
//  - POST /api/auth/logout   -> sign out
// A warning pop-up shows 2 minutes before the session ends.

const WARNING_MS = 2 * 60 * 1000;

export function useAuthSession() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [ready, setReady] = useState(false);

  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [showExpiry, setShowExpiry] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [extending, setExtending] = useState(false);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      sessionStorage.removeItem("taxflow_profile_submitted");
      router.replace("/login");
      router.refresh();
    }
  }, [router]);

  // 1. Load the signed-in user
  useEffect(() => {
    let alive = true;

    (async () => {
      let redirecting = false;
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) {
          redirecting = true;
          router.replace("/login");
          return;
        }
        const data = await res.json();
        if (alive && data.success && data.data) {
          setUser(data.data);
          if (data.data.session_expires_at) {
            setExpiresAt(new Date(data.data.session_expires_at).getTime());
          }
        }
      } catch (error) {
        console.error("Failed to fetch user session:", error);
      } finally {
        if (alive && !redirecting) setReady(true);
      }
    })();

    return () => {
      alive = false;
    };
  }, [router]);

  // 2. Watch the session clock
  useEffect(() => {
    if (!expiresAt) return;

    const tick = () => {
      const left = expiresAt - Date.now();
      if (left <= 0) {
        setShowExpiry(false);
        signOut();
        return;
      }
      setSecondsLeft(Math.ceil(left / 1000));
      setShowExpiry(left <= WARNING_MS);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, signOut]);

  async function continueSession() {
    setExtending(true);
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      if (!res.ok) {
        await signOut();
        return;
      }
      const data = await res.json();
      if (data?.data?.session_expires_at) {
        setExpiresAt(new Date(data.data.session_expires_at).getTime());
      }
      setShowExpiry(false);
    } catch {
      await signOut();
    } finally {
      setExtending(false);
    }
  }

  return { user, ready, showExpiry, secondsLeft, extending, signOut, continueSession };
}

// --------------------------------------------------
// "Your session is about to end" pop-up (same as the dashboard's)
// --------------------------------------------------

export function SessionExpiryModal({
  show,
  secondsLeft,
  extending,
  onSignOut,
  onContinue,
}: {
  show: boolean;
  secondsLeft: number;
  extending: boolean;
  onSignOut: () => void;
  onContinue: () => void;
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 text-yellow-700">
          <Clock3 size={24} />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">Your session is about to end</h2>
        <p className="mt-2 text-sm text-slate-500">Do you want to continue? You will be signed out in</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
          {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onSignOut}
            disabled={extending}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            No, sign out
          </button>
          <button
            onClick={onContinue}
            disabled={extending}
            className="flex-1 rounded-xl bg-[#0B1B36] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {extending ? "Please wait…" : "Yes, stay signed in"}
          </button>
        </div>
      </div>
    </div>
  );
}