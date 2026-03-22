"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });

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
          Create your account
        </h1>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "32px", fontSize: "14px" }}>
          Start syncing your Shopify orders today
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

        <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Input
            id="name"
            label="Full name"
            type="text"
            placeholder="Jane Smith"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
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
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="accent"
            loading={loading}
            style={{ width: "100%", marginTop: "8px" }}
          >
            Create account →
          </Button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--color-text-muted)" }}>
          Already have an account?{" "}
          <Link
            href="/login"
            style={{ color: "var(--color-text)", fontWeight: 600, textDecoration: "underline" }}
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
