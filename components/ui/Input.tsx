"use client";

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export default function Input({
  label,
  error,
  hint,
  id,
  className = "",
  ...props
}: InputProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {label && (
        <label
          htmlFor={id}
          style={{
            fontSize: "13px",
            fontWeight: 500,
            fontFamily: "var(--font-body)",
            color: "var(--color-text)",
          }}
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`brutal-input ${error ? "error" : ""} ${className}`}
        {...props}
      />
      {error && (
        <span
          style={{
            fontSize: "12px",
            color: "var(--color-coral)",
            fontWeight: 500,
          }}
        >
          {error}
        </span>
      )}
      {hint && !error && (
        <span
          style={{ fontSize: "12px", color: "var(--color-text-muted)" }}
        >
          {hint}
        </span>
      )}
    </div>
  );
}
