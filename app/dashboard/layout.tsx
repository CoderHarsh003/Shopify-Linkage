import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/layout/Sidebar";
import { ToastContainer } from "@/components/ui/Toast";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get profile data
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar
        userEmail={user.email}
        userName={profile?.full_name || undefined}
      />

      {/* Main content — offset for sidebar  */}
      <div
        style={{
          marginLeft: "240px",
          flex: 1,
          minHeight: "100vh",
          background: "var(--color-bg)",
        }}
        className="dashboard-main"
      >
        {children}
      </div>

      <ToastContainer />

      <style>{`
        @media (min-width: 768px) {
          .dashboard-main {
            padding-top: 12px;
          }
        }
        @media (max-width: 767px) {
          .dashboard-main {
            margin-left: 0 !important;
            padding-top: 56px;
          }
        }
      `}</style>
    </div>
  );
}
