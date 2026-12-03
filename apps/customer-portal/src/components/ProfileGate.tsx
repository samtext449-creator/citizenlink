"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

// --------------------------------------------------
// Profile gate
// Buttons stay visible and enabled. When someone whose profile is not
// approved tries a sensitive action, this pop-up tells them why.
// --------------------------------------------------

export type ProfileStatus = "incomplete" | "pending_approval" | "approved";

// Same mapping the dashboard uses
export function getProfileStatus(user: any): ProfileStatus {
  const raw = String(user?.profile_status ?? "incomplete").toLowerCase();
  if (raw === "approved") return "approved";
  if (["pending", "pending_approval", "completed", "submitted"].includes(raw)) {
    return "pending_approval";
  }
  return "incomplete";
}

type Gate = {
  /** Call before a sensitive action. Returns true if allowed; otherwise shows the pop-up and returns false. */
  ensureApproved: () => boolean;
  /** Call with a failed API response. Shows the pop-up and returns true if the server said the profile is not approved. */
  handleBlocked: (res: Response, data?: any) => boolean;
  /** Show the pop-up directly. */
  showBlocked: () => void;
};

const GateContext = createContext<Gate>({
  ensureApproved: () => true,
  handleBlocked: () => false,
  showBlocked: () => {},
});

export const useProfileGate = () => useContext(GateContext);

export function ProfileGateProvider({
  status,
  children,
}: {
  status: ProfileStatus;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // The server's answer wins over what the page believes
  const [serverStatus, setServerStatus] = useState<ProfileStatus | null>(null);

  const shown: ProfileStatus = serverStatus ?? status;

  const showBlocked = useCallback(() => setOpen(true), []);

  const ensureApproved = useCallback(() => {
    if (status === "approved") return true;
    setOpen(true);
    return false;
  }, [status]);

  const handleBlocked = useCallback((res: Response, data?: any) => {
    const code = typeof data?.error === "string" ? data.error : data?.error?.code;
    if (res.status === 403 && code === "PROFILE_NOT_APPROVED") {
      if (status === "approved") setServerStatus("pending_approval");
      setOpen(true);
      return true;
    }
    return false;
  }, [status]);

  const value = useMemo(() => ({ ensureApproved, handleBlocked, showBlocked }), [ensureApproved, handleBlocked, showBlocked]);

  const pending = shown === "pending_approval";

  return (
    <GateContext.Provider value={value}>
      {children}

      {open && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 text-yellow-700">
              <AlertCircle size={24} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {pending ? "Waiting for approval" : "Complete your profile first"}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {pending
                ? "Your profile has been submitted and is waiting for approval. You can link a KRA account, create workflows and make payments once Taxflow approves it."
                : "You need to complete your profile and get it approved before you can link a KRA account, create workflows or make payments."}
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                {pending ? "OK" : "Not now"}
              </button>

              {!pending && (
                <button
                  onClick={() => {
                    setOpen(false);
                    router.push("/self-declaration");
                  }}
                  className="flex-1 rounded-xl bg-[#0B1B36] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Complete Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </GateContext.Provider>
  );
}