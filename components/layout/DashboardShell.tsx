import React from "react";

interface DashboardShellProps {
  children: React.ReactNode;
  title: string;
  action?: React.ReactNode;
}

export default function DashboardShell({
  children,
  title,
  action,
}: DashboardShellProps) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "var(--color-bg)",
      }}
    >
      {/* Page title bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "24px 32px",
          borderBottom: "2px solid #000",
          background: "var(--color-surface)",
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "28px",
            fontWeight: 700,
            color: "var(--color-text)",
          }}
        >
          {title}
        </h1>
        {action && <div>{action}</div>}
      </div>

      {/* Content */}
      <div style={{ padding: "32px", flex: 1 }}>{children}</div>
    </div>
  );
}
