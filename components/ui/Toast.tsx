"use client";

import React, { useEffect, useState } from "react";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss: () => void;
}

const typeStyles: Record<ToastType, { borderColor: string; icon: string }> = {
  success: { borderColor: "var(--color-lime)", icon: "✓" },
  error:   { borderColor: "var(--color-coral)", icon: "✕" },
  info:    { borderColor: "var(--color-sky)", icon: "ℹ" },
};

export function Toast({ message, type = "success", duration = 3000, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(true);
  const { borderColor, icon } = typeStyles[type];

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, duration);
    return () => clearTimeout(t);
  }, [duration, onDismiss]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        background: "#000",
        color: "#fff",
        border: "2px solid #000",
        borderLeft: `5px solid ${borderColor}`,
        padding: "14px 20px",
        fontFamily: "var(--font-body)",
        fontSize: "14px",
        fontWeight: 500,
        minWidth: "280px",
        boxShadow: "var(--shadow-md)",
        transition: "all 0.3s ease",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(100%)",
      }}
    >
      <span style={{ fontWeight: 700, color: borderColor }}>{icon}</span>
      {message}
    </div>
  );
}

// Toast container / context
interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

let _addToast: ((msg: string, type?: ToastType) => void) | null = null;

export function addToast(message: string, type: ToastType = "success") {
  if (_addToast) _addToast(message, type);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    _addToast = (message, type = "success") => {
      const id = Date.now().toString();
      setToasts((prev) => [...prev, { id, message, type }]);
    };
    return () => { _addToast = null; };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: "24px",
        right: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        zIndex: 9999,
      }}
    >
      {toasts.map((t) => (
        <Toast
          key={t.id}
          message={t.message}
          type={t.type}
          onDismiss={() =>
            setToasts((prev) => prev.filter((x) => x.id !== t.id))
          }
        />
      ))}
    </div>
  );
}
