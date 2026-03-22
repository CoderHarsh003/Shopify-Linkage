"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "24px",
          fontWeight: 700,
          color: "var(--color-text)",
          textDecoration: "none",
          marginBottom: "32px",
        }}
      >
        Order<span style={{ color: "var(--color-yellow)" }}>Sync</span>
      </Link>

      {/* Card */}
      <div
        className="brutal-card"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "40px",
          boxShadow: "var(--shadow-xl)",
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "24px",
            fontWeight: 700,
            marginBottom: "8px",
          }}
        >
          Welcome back
        </h1>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "32px", fontSize: "14px" }}>
          Log in to your OrderSync account
        </p>

        {error && (
          <div
            style={{
              background: "var(--color-coral)",
              border: "2px solid #000",
              padding: "12px 16px",
              fontSize: "14px",
              fontWeight: 500,
              marginBottom: "20px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Input
            id="email"
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            style={{ width: "100%", marginTop: "8px" }}
          >
            Log in →
          </Button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--color-text-muted)" }}>
          Don't have an account?{" "}
          <Link
            href="/signup"
            style={{ color: "var(--color-text)", fontWeight: 600, textDecoration: "underline" }}
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
