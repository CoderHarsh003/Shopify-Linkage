"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import DashboardShell from "@/components/layout/DashboardShell";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { addToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setEmail(user.email || "");
      const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      if (data) setName(data.full_name || "");
    });
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("profiles").upsert({ id: user.id, full_name: name });
    if (email !== user.email) {
      await supabase.auth.updateUser({ email });
    }
    addToast("Profile saved", "success");
    setSavingProfile(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    setSavingPassword(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      addToast("Failed: " + error.message, "error");
    } else {
      addToast("Password updated", "success");
      setNewPassword("");
      setConfirmPassword("");
    }
    setSavingPassword(false);
  }

  async function handleDeleteAccount() {
    const confirmed = prompt('Type "DELETE" to permanently delete your account and all data:');
    if (confirmed !== "DELETE") return;
    setDeletingAccount(true);
    // Would call a server-side delete endpoint in production
    addToast("Account deletion request submitted", "info");
    setDeletingAccount(false);
  }

  return (
    <DashboardShell title="Settings">
      <div style={{ maxWidth: "560px" }}>

        {/* Account section */}
        <section style={{ marginBottom: "40px" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>
            Account
          </h2>
          <div className="section-divider" style={{ margin: "0 0 24px" }} />
          <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <Input
              id="name"
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            <Input
              id="email"
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <div>
              <Button type="submit" variant="primary" loading={savingProfile}>
                Save changes
              </Button>
            </div>
          </form>
        </section>

        {/* Security section */}
        <section style={{ marginBottom: "40px" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>
            Security
          </h2>
          <div className="section-divider" style={{ margin: "0 0 24px" }} />
          <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <Input
              id="new-password"
              label="New password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              error={passwordError}
            />
            <Input
              id="confirm-password"
              label="Confirm new password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
            />
            <div>
              <Button type="submit" variant="primary" loading={savingPassword}>
                Update password
              </Button>
            </div>
          </form>
        </section>

        {/* Danger zone */}
        <section>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, marginBottom: "8px", color: "var(--color-coral)" }}>
            Danger Zone
          </h2>
          <div style={{ borderTop: "3px solid var(--color-coral)", margin: "0 0 24px" }} />
          <div
            className="brutal-card"
            style={{
              padding: "24px",
              borderColor: "var(--color-coral)",
              boxShadow: "4px 4px 0px var(--color-coral)",
            }}
          >
            <p style={{ fontSize: "14px", marginBottom: "16px", color: "var(--color-text-muted)" }}>
              Permanently delete your account and all your data, including all synced orders and connected stores.
              <strong style={{ color: "var(--color-text)" }}> This cannot be undone.</strong>
            </p>
            <Button
              variant="danger"
              loading={deletingAccount}
              onClick={handleDeleteAccount}
            >
              Delete my account
            </Button>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
