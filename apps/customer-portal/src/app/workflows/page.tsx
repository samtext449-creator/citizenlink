"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PanelLeft } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import WorkflowsPage from "../../components/workflows/WorkflowsPage";
import { ProfileGateProvider } from "../../components/ProfileGate";

export default function WorkflowsRoute() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F9F8]" />}>
      <WorkflowsContent />
    </Suspense>
  );
}

function WorkflowsContent() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.status === 401 ? router.replace("/login") : r.json()))
      .then((d) => d?.success && setUser(d.data))
      .catch(() => {});
  }, [router]);

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
  }

  const userName = user?.first_name || user?.business_name || "Sam";

  return (
    <ProfileGateProvider status="approved">
      <div className="min-h-screen bg-[#F7F9F8] text-slate-800">
        <Sidebar
          user={user}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          onSignOut={handleSignOut}
        />
        <div className={`min-h-screen transition-all duration-300 ${collapsed ? "lg:ml-[76px]" : "lg:ml-[260px]"}`}>
          <header className="sticky top-0 z-30 flex h-14 items-center border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
              <PanelLeft size={18} />
            </button>
            <button onClick={() => setCollapsed(!collapsed)} className="hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:block">
              <PanelLeft size={18} />
            </button>
            <h2 className="ml-3 text-sm font-medium text-slate-700">Workflows</h2>
          </header>
          <main>
            <WorkflowsPage userName={userName} />
          </main>
        </div>
      </div>
    </ProfileGateProvider>
  );
}
