"use client";

import React from "react";

type ButtonVariant = "primary" | "accent" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
  asChild?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "brutal-btn brutal-btn-primary",
  accent: "brutal-btn brutal-btn-accent",
  ghost: "brutal-btn brutal-btn-ghost",
  danger: "brutal-btn brutal-btn-danger",
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: { padding: "7px 14px", fontSize: "13px" },
  md: { padding: "10px 20px", fontSize: "14px" },
  lg: { padding: "14px 28px", fontSize: "15px" },
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      className={variantClasses[variant]}
      disabled={disabled || loading}
      style={{
        ...sizeStyles[size],
        opacity: disabled || loading ? 0.55 : 1,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        ...style,
      }}
      {...props}
    >
      {loading ? (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            style={{ animation: "spin 0.8s linear infinite" }}
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          Loading…
        </>
      ) : (
        children
      )}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </button>
  );
}
