// app/dashboard/DashboardLayoutClient.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardNavbar from "./Share/DashboardNavbar";
import Sidebar from "./sidebar/Sidebar";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import RoleSelectionModal from "@/components/auth/RoleSelectionModal";
import { Clock, Loader2 } from "lucide-react";

export default function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();

  const {
    data: dbUser,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["currentUser", session?.user?.email],
    queryFn: async () => {
      if (!session?.user?.email) return null;
      const res = await axios.get(`/api/user/me?email=${session.user.email}`);
      return res.data;
    },
    enabled: status === "authenticated" && !!session?.user?.email,
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    } else if (
      status === "authenticated" &&
      !isLoading &&
      !isFetching &&
      dbUser === null
    ) {
      router.replace("/login");
    }
  }, [status, isLoading, isFetching, dbUser, router]);

  if (
    status === "loading" ||
    status === "unauthenticated" ||
    isLoading ||
    (status === "authenticated" && isFetching && !dbUser) ||
    !dbUser
  ) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-primary)]">
        <Loader2
          className="animate-spin"
          size={48}
          style={{ color: "var(--primary)" }}
        />
      </div>
    );
  }

  if (dbUser.role === "" && dbUser.status === "pending") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--bg-primary)] p-6 text-center">
        <div
          className="p-4 rounded-full mb-6 bg-[var(--bg-secondary)]"
          style={{ border: "1px solid var(--border-color)" }}
        >
          <Clock size={48} style={{ color: "var(--primary)" }} />
        </div>
        <h2
          className="mb-2 text-3xl font-black"
          style={{ color: "var(--text-primary)" }}
        >
          Application Pending
        </h2>
        <p
          className="max-w-md mb-8 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Thanks for applying to be a coach. Our team is currently reviewing
          your profile. You will be notified once your application is approved.
        </p>
        <button
          onClick={() => (window.location.href = "/")}
          className="btn-primary"
        >
          Return to Homepage
        </button>
      </div>
    );
  }

  // Only show role selection for authenticated, newly registered users with no role assigned yet
  if (dbUser.role === "" && dbUser.status === "none") {
    return <RoleSelectionModal email={session?.user?.email || ""} />;
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[var(--bg-primary)]">
      <DashboardNavbar
        sidebarOpen={sidebarOpen}
        onMenuToggle={() => setSidebarOpen((o) => !o)}
        user={dbUser}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 overflow-y-auto bg-[var(--bg-primary)] p-4 md:px-6 md:py-8 lg:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
