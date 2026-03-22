"use client";

import React from "react";

type BadgeVariant = "connected" | "syncing" | "error" | "inactive" | "paid" | "pending" | "refunded" | "default";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

const badgeColors: Record<BadgeVariant, { bg: string; color: string }> = {
  connected: { bg: "var(--color-lime)", color: "#000" },
  paid:       { bg: "var(--color-lime)", color: "#000" },
  syncing:    { bg: "var(--color-yellow)", color: "#000" },
  pending:    { bg: "var(--color-yellow)", color: "#000" },
  error:      { bg: "var(--color-coral)", color: "#000" },
  refunded:   { bg: "var(--color-coral)", color: "#000" },
  inactive:   { bg: "#eee", color: "#555" },
  default:    { bg: "var(--color-sky)", color: "#000" },
};

export default function Badge({ variant = "default", children }: BadgeProps) {
  const { bg, color } = badgeColors[variant];
  return (
    <span
      className="brutal-badge"
      style={{ background: bg, color }}
    >
      {children}
    </span>
  );
}
