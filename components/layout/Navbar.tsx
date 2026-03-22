import React from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function Navbar() {
  return (
    <nav
      style={{
        background: "#000",
        color: "#fff",
        height: "60px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
        position: "sticky",
        top: 0,
        zIndex: 100,
        borderBottom: "3px solid var(--color-yellow)",
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "20px",
          fontWeight: 700,
          color: "#fff",
          textDecoration: "none",
          letterSpacing: "-0.5px",
        }}
      >
        Order<span style={{ color: "var(--color-yellow)" }}>Sync</span>
      </Link>

      {/* Nav links */}
      <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
        <Link
          href="#how-it-works"
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "14px",
            fontWeight: 500,
            color: "#fff",
            textDecoration: "none",
            transition: "color 0.1s",
          }}
          className="nav-link"
        >
          How it works
        </Link>
        <Link href="/login" style={{ textDecoration: "none" }}>
          <button
            style={{
              background: "none",
              border: "none",
              color: "#fff",
              fontFamily: "var(--font-body)",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
              padding: 0,
            }}
          >
            Log in
          </button>
        </Link>
        <Link href="/signup" style={{ textDecoration: "none" }}>
          <Button variant="accent" size="sm">
            Get Started →
          </Button>
        </Link>
      </div>

      <style>{`
        .nav-link:hover { color: var(--color-yellow) !important; }
      `}</style>
    </nav>
  );
}
