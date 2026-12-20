"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import SoloraWorkspace from "../../components/solora/SoloraWorkspace";

export default function SoloraRoute() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.status === 401 ? router.replace("/login") : r.json()))
      .then((d) => d?.success && setUser(d.data))
      .catch(() => {});
  }, [router]);

  const userName =
    user?.first_name || user?.business_name || "Sam";

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC]">
      <SoloraWorkspace
        userName={userName}
        onNavigate={(page) => {
          if (page === "Workflows" || page === "/workflows") {
            router.push("/workflows");
          } else if (page === "Overview" || page === "Dashboard") {
            router.push("/dashboard");
          }
        }}
      />
    </div>
  );
}
