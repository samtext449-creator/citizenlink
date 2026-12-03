"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import WorkflowsPage from "./WorkflowsPage";
import { SessionExpiryModal, useAuthSession } from "./useAuthSession";
import { ProfileGateProvider, getProfileStatus } from "../../components/ProfileGate";

// Standalone route: /workflows
export default function WorkflowsRoute() {
  const router = useRouter();
  const { user, ready, showExpiry, secondsLeft, extending, signOut, continueSession } =
    useAuthSession();

  // Back to a dashboard page, e.g. goTo("My Subscription") or goTo("Overview")
  const goTo = (page: string) =>
    router.push(
      page === "Overview" ? "/dashboard" : `/dashboard?page=${encodeURIComponent(page)}`
    );

  if (!ready) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="animate-spin text-slate-400" size={22} />
      </div>
    );
  }

  const userName =
    user?.first_name ||
    user?.business_name ||
    user?.email?.split("@")[0] ||
    "User";

  return (
    <ProfileGateProvider status={getProfileStatus(user)}>
      <WorkflowsPage
        userName={userName}
        onExit={() => router.push("/dashboard")}
        onNavigate={goTo}
        onGoToPricing={() => goTo("My Subscription")}
        onLinkPin={() => goTo("Linked Accounts")}
      />

      <SessionExpiryModal
        show={showExpiry}
        secondsLeft={secondsLeft}
        extending={extending}
        onSignOut={signOut}
        onContinue={continueSession}
      />
    </ProfileGateProvider>
  );
}