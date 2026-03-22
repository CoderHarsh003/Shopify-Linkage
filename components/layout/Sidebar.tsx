"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: "◈" },
  { href: "/dashboard/orders", label: "Orders", icon: "≡" },
  { href: "/dashboard/stores", label: "Stores", icon: "⊞" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙" },
];

interface SidebarProps {
  userEmail?: string;
  userName?: string;
}

export default function Sidebar({ userEmail, userName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initial = userName?.[0]?.toUpperCase() || userEmail?.[0]?.toUpperCase() || "U";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const sidebarContent = (
    <div
      style={{
        width: "240px",
        background: "#000",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "24px 0",
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 200,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "0 24px 32px" }}>
        <Link
          href="/dashboard"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "20px",
            fontWeight: 700,
            color: "#fff",
            textDecoration: "none",
          }}
        >
          Order<span style={{ color: "var(--color-yellow)" }}>Sync</span>
        </Link>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1 }}>
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: 500,
                fontFamily: "var(--font-body)",
                textDecoration: "none",
                background: isActive ? "var(--color-yellow)" : "transparent",
                color: isActive ? "#000" : "#fff",
                borderLeft: isActive ? "4px solid #000" : "4px solid transparent",
                transition: "background 0.1s",
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = "#1a1a1a";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              <span style={{ fontSize: "16px" }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User info + logout */}
      <div style={{ padding: "24px", borderTop: "1px solid #333" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              background: "var(--color-yellow)",
              color: "#000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "16px",
              border: "2px solid #fff",
            }}
          >
            {initial}
          </div>
          <div style={{ overflow: "hidden" }}>
            {userName && (
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {userName}
              </div>
            )}
            <div style={{ fontSize: "11px", color: "#888", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {userEmail}
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            background: "none",
            border: "1px solid #444",
            color: "#aaa",
            padding: "6px 12px",
            fontSize: "13px",
            cursor: "pointer",
            width: "100%",
            fontFamily: "var(--font-body)",
            textAlign: "left",
            transition: "all 0.1s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-coral)";
            (e.currentTarget as HTMLButtonElement).style.color = "var(--color-coral)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = "#444";
            (e.currentTarget as HTMLButtonElement).style.color = "#aaa";
          }}
        >
          → Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar: hidden on mobile, fixed on desktop */}
      <div className="sidebar-desktop" style={{ width: "240px", flexShrink: 0 }}>
        {sidebarContent}
      </div>

      {/* Mobile hamburger header */}
      <div
        className="sidebar-mobile-header"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "56px",
          background: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          zIndex: 300,
          borderBottom: "2px solid var(--color-yellow)",
        }}
      >
        <span style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, color: "#fff" }}>
          Order<span style={{ color: "var(--color-yellow)" }}>Sync</span>
        </span>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ background: "none", border: "2px solid #fff", color: "#fff", padding: "4px 8px", cursor: "pointer", fontSize: "16px" }}
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 250 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: "240px", height: "100%" }}>
            {sidebarContent}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 767px) {
          .sidebar-desktop { display: none !important; }
          .sidebar-mobile-header { display: flex !important; }
        }
        @media (min-width: 768px) {
          .sidebar-desktop { display: block !important; }
          .sidebar-mobile-header { display: none !important; }
        }
      `}</style>
    </>
  );
}
