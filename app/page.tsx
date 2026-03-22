import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Navbar />

      {/* ── HERO ── */}
      <section
        id="hero"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "80px 32px 100px",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {/* Decorative yellow rectangle */}
        <div
          style={{
            position: "absolute",
            top: "-40px",
            right: "-60px",
            width: "420px",
            height: "420px",
            background: "var(--color-yellow)",
            transform: "rotate(3deg)",
            zIndex: 0,
            border: "3px solid #000",
          }}
        />

        <div style={{ position: "relative", zIndex: 1, maxWidth: "700px" }}>
          <div
            style={{
              display: "inline-block",
              background: "var(--color-lime)",
              border: "2px solid #000",
              padding: "4px 12px",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: "24px",
            }}
          >
            Free · No Setup Fees · Built for merchants
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(40px, 7vw, 72px)",
              fontWeight: 700,
              lineHeight: 1.05,
              marginBottom: "24px",
              color: "var(--color-text)",
            }}
          >
            Your Shopify orders.
            <br />
            <span
              style={{
                background: "var(--color-yellow)",
                padding: "0 8px",
                display: "inline-block",
                border: "2px solid #000",
              }}
            >
              All in one place.
            </span>
          </h1>

          <p
            style={{
              fontSize: "18px",
              color: "var(--color-text-muted)",
              maxWidth: "480px",
              marginBottom: "40px",
              lineHeight: 1.7,
            }}
          >
            Connect your Shopify store with a Custom App access token and get a
            clean, unified dashboard of every order — customer details included.
          </p>

          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <Link
              href="/signup"
              className="brutal-btn brutal-btn-primary"
              style={{ fontSize: "16px", padding: "14px 32px" }}
            >
              Get Started — it's free →
            </Link>
            <a
              href="#how-it-works"
              className="brutal-btn brutal-btn-ghost"
              style={{ fontSize: "16px", padding: "14px 32px" }}
            >
              See how it works
            </a>
          </div>
        </div>

        {/* Dashboard mockup */}
        <div
          className="brutal-card"
          style={{
            position: "absolute",
            right: "0",
            top: "60px",
            width: "clamp(300px, 40vw, 520px)",
            transform: "rotate(-1.5deg)",
            padding: "0",
            overflow: "hidden",
            display: "none",
          }}
        >
          {/* Shown on large screens only via CSS below */}
        </div>
      </section>

      {/* Dashboard preview card — visible on large screens */}
      <section
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 32px 80px",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <div
          className="brutal-card"
          style={{
            background: "#1a1a1a",
            color: "#fff",
            padding: "20px",
            width: "100%",
            maxWidth: "640px",
            transform: "rotate(-1deg)",
            boxShadow: "var(--shadow-xl)",
          }}
        >
          <div style={{ display: "flex", gap: "6px", marginBottom: "16px" }}>
            <div style={{ width: "12px", height: "12px", background: "var(--color-coral)", borderRadius: "50%", border: "1px solid #000" }} />
            <div style={{ width: "12px", height: "12px", background: "var(--color-yellow)", borderRadius: "50%", border: "1px solid #000" }} />
            <div style={{ width: "12px", height: "12px", background: "var(--color-lime)", borderRadius: "50%", border: "1px solid #000" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginBottom: "16px" }}>
            {[
              { label: "Total Orders", val: "1,284", bg: "var(--color-yellow)" },
              { label: "Revenue", val: "₹2.4L", bg: "var(--color-lime)" },
              { label: "Stores", val: "3", bg: "var(--color-sky)" },
              { label: "Last Sync", val: "2m ago", bg: "#333" },
            ].map((s) => (
              <div key={s.label} style={{ background: s.bg, border: "2px solid #fff", padding: "12px", color: s.bg === "#333" ? "#fff" : "#000" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "18px", fontWeight: 700 }}>{s.val}</div>
                <div style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "4px" }}>{s.label}</div>
              </div>
            ))}
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ background: "#000" }}>
                {["Order #", "Customer", "Total", "Status"].map((h) => (
                  <th key={h} style={{ padding: "8px 10px", textAlign: "left", color: "#fff", fontWeight: 700, letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { num: "#1042", name: "Priya Sharma", total: "₹2,800", status: "Paid" },
                { num: "#1041", name: "Rahul Mehta", total: "₹5,200", status: "Pending" },
                { num: "#1040", name: "Anjali Singh", total: "₹1,350", status: "Refunded" },
              ].map((row) => (
                <tr key={row.num} style={{ borderBottom: "1px solid #333" }}>
                  <td style={{ padding: "8px 10px", fontFamily: "var(--font-mono)", color: "var(--color-yellow)" }}>{row.num}</td>
                  <td style={{ padding: "8px 10px", color: "#ccc" }}>{row.name}</td>
                  <td style={{ padding: "8px 10px", fontFamily: "var(--font-mono)", color: "#fff" }}>{row.total}</td>
                  <td style={{ padding: "8px 10px" }}>
                    <span style={{
                      background: row.status === "Paid" ? "var(--color-lime)" : row.status === "Pending" ? "var(--color-yellow)" : "var(--color-coral)",
                      color: "#000",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      fontSize: "11px",
                      fontWeight: 700,
                      border: "1px solid #000",
                    }}>{row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section
        id="how-it-works"
        style={{
          background: "#000",
          padding: "80px 32px",
          borderTop: "3px solid #000",
          borderBottom: "3px solid #000",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "36px",
              fontWeight: 700,
              color: "#fff",
              marginBottom: "56px",
              textAlign: "center",
            }}
          >
            Get syncing in{" "}
            <span style={{ color: "var(--color-yellow)" }}>3 steps</span>
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "24px",
            }}
          >
            {[
              {
                num: "01",
                title: "Create your account",
                desc: "Sign up with your email. No credit card required. Takes 30 seconds.",
              },
              {
                num: "02",
                title: "Connect your Shopify store",
                desc: "Generate a Custom App access token in Shopify Admin. We guide you step by step.",
              },
              {
                num: "03",
                title: "See all your orders",
                desc: "All your orders — customer names, phones, totals — synced and searchable in one dashboard.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="brutal-card"
                style={{ padding: "32px 28px" }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "72px",
                    fontWeight: 700,
                    color: "var(--color-yellow)",
                    lineHeight: 1,
                    marginBottom: "16px",
                  }}
                >
                  {step.num}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "20px",
                    fontWeight: 700,
                    marginBottom: "12px",
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ color: "var(--color-text-muted)", fontSize: "15px", lineHeight: 1.7 }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section
        style={{
          background: "var(--color-bg)",
          padding: "80px 32px",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "36px",
              fontWeight: 700,
              marginBottom: "56px",
              textAlign: "center",
            }}
          >
            Everything you need
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "24px",
            }}
          >
            {[
              {
                accent: "#FFE033",
                icon: "⚡",
                title: "Full + Incremental Sync",
                desc: "Pull all historical orders on first connect. Only new/updated orders on subsequent syncs. Your 'Sync Now' button is always ready.",
              },
              {
                accent: "#C8F135",
                icon: "🔒",
                title: "Secure Token Storage",
                desc: "Your Shopify access token is encrypted in Supabase Vault — never stored as plain text. Only you can access your store's data.",
              },
              {
                accent: "#A8D8FF",
                icon: "🔍",
                title: "Filter & Search Orders",
                desc: "Search by order number or customer name. Filter by store, financial status, or date range. Find any order in seconds.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="brutal-card"
                style={{ padding: "32px 28px", background: f.accent }}
              >
                <div style={{ fontSize: "40px", marginBottom: "20px" }}>{f.icon}</div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "20px",
                    fontWeight: 700,
                    marginBottom: "12px",
                    color: "#000",
                  }}
                >
                  {f.title}
                </h3>
                <p style={{ color: "#333", fontSize: "15px", lineHeight: 1.7 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA STRIP ── */}
      <section
        style={{
          background: "var(--color-yellow)",
          border: "3px solid #000",
          borderLeft: "none",
          borderRight: "none",
          padding: "64px 32px",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "40px",
            fontWeight: 700,
            marginBottom: "16px",
          }}
        >
          Ready to sync your orders?
        </h2>
        <p style={{ fontSize: "18px", marginBottom: "32px", color: "#333" }}>
          Free forever. No agency BS. Just your orders, clean and clear.
        </p>
        <Link
          href="/signup"
          className="brutal-btn brutal-btn-primary"
          style={{ fontSize: "16px", padding: "16px 40px" }}
        >
          Get Started → it's free
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          background: "#000",
          color: "#fff",
          padding: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "18px" }}>
          Order<span style={{ color: "var(--color-yellow)" }}>Sync</span>
        </span>
        <span style={{ color: "#888", fontSize: "13px" }}>
          Built with Next.js &amp; Supabase · Personal project
        </span>
        <div style={{ display: "flex", gap: "24px" }}>
          <Link href="/login" style={{ color: "#888", fontSize: "13px", textDecoration: "none" }}>
            Log in
          </Link>
          <Link href="/signup" style={{ color: "var(--color-yellow)", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>
            Sign up free
          </Link>
        </div>
      </footer>
    </div>
  );
}
