"use client";

import React from "react";

interface CardProps {
  children: React.ReactNode;
  accent?: "yellow" | "lime" | "coral" | "sky" | "lavender";
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

const accentColors: Record<string, string> = {
  yellow: "var(--color-yellow)",
  lime: "var(--color-lime)",
  coral: "var(--color-coral)",
  sky: "var(--color-sky)",
  lavender: "var(--color-lavender)",
};

export default function Card({
  children,
  accent,
  interactive = false,
  className = "",
  style,
  onClick,
}: CardProps) {
  return (
    <div
      className={
        interactive
          ? `brutal-card-interactive ${className}`
          : `brutal-card ${className}`
      }
      style={{
        padding: "20px 24px",
        background: accent ? accentColors[accent] : "var(--color-surface)",
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
