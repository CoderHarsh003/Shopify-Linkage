import React from "react";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/layout/DashboardShell";
import Link from "next/link";
import Badge from "@/components/ui/Badge";

export default async function OverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch stats
  const { count: totalOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  const { data: stores } = await supabase
    .from("stores")
    .select("*")
    .eq("user_id", user!.id)
    .eq("is_active", true);

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user!.id)
    .order("shopify_created_at", { ascending: false })
    .limit(20);

  // Revenue from this month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const { data: monthOrders } = await supabase
    .from("orders")
    .select("total_price")
    .eq("user_id", user!.id)
    .gte("shopify_created_at", startOfMonth);

  const monthRevenue = monthOrders?.reduce((sum, o) => sum + (o.total_price || 0), 0) || 0;

  const latestStore = stores?.sort(
    (a, b) =>
      new Date(b.last_synced_at || 0).getTime() -
      new Date(a.last_synced_at || 0).getTime()
  )[0];

  function timeAgo(date: string | null) {
    if (!date) return "Never";
    const secs = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (secs < 60) return `${secs}s ago`;
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
    return `${Math.floor(secs / 86400)}d ago`;
  }

  const stats = [
    { label: "Orders This Month", value: monthOrders?.length || 0, accent: "yellow" as const },
    { label: "Total Revenue", value: `₹${monthRevenue.toLocaleString("en-IN")}`, accent: "lime" as const },
    { label: "Stores Connected", value: stores?.length || 0, accent: "sky" as const },
    { label: "Last Sync", value: timeAgo(latestStore?.last_synced_at || null), accent: "lavender" as const },
  ];

  function getStatusVariant(status: string | null) {
    switch (status?.toLowerCase()) {
      case "paid": return "paid";
      case "pending": return "pending";
      case "refunded": return "refunded";
      default: return "default" as const;
    }
  }

  return (
    <DashboardShell
      title="Overview"
      action={
        <Link href="/dashboard/stores" className="brutal-btn brutal-btn-accent" style={{ textDecoration: "none", fontSize: "14px", padding: "10px 20px" }}>
          + Connect Store
        </Link>
      }
    >
      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "40px",
        }}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            className="brutal-card"
            style={{
              padding: "24px",
              background: `var(--color-${s.accent})`,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "28px",
                fontWeight: 700,
                color: "#000",
                marginBottom: "6px",
              }}
            >
              {s.value}
            </div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "#333",
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Store tiles */}
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "20px",
          fontWeight: 700,
          marginBottom: "16px",
        }}
      >
        Your Stores
      </h2>
      <div
        style={{
          display: "flex",
          gap: "16px",
          overflowX: "auto",
          paddingBottom: "8px",
          marginBottom: "40px",
        }}
      >
        {stores?.map((store) => (
          <div
            key={store.id}
            className="brutal-card"
            style={{ padding: "20px", minWidth: "220px", flexShrink: 0 }}
          >
            <div style={{ fontFamily: "var(--font-display)", fontSize: "16px", fontWeight: 700, marginBottom: "6px" }}>
              {store.shop_name || store.shop_domain}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "12px" }}>
              {store.shop_domain}
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Badge variant="connected">Connected</Badge>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "#555" }}>
                {store.order_count} orders
              </span>
            </div>
          </div>
        ))}

        {/* "Add Store" dashed card */}
        <Link
          href="/dashboard/stores"
          style={{ textDecoration: "none" }}
        >
          <div
            style={{
              minWidth: "220px",
              height: "100%",
              minHeight: "120px",
              border: "3px dashed #000",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              cursor: "pointer",
              background: "transparent",
              transition: "background 0.1s",
              padding: "20px",
            }}
            className="add-store-card"
          >
            <span style={{ fontSize: "28px", fontWeight: 700 }}>+</span>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-muted)" }}>Connect a store</span>
          </div>
        </Link>
      </div>

      {/* Recent orders */}
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "20px",
          fontWeight: 700,
          marginBottom: "16px",
        }}
      >
        Recent Orders
      </h2>

      {recentOrders && recentOrders.length > 0 ? (
        <div style={{ border: "3px solid #000", overflowX: "auto" }}>
          <table className="brutal-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
                      #{order.order_number}
                    </span>
                  </td>
                  <td>{order.customer_name || "—"}</td>
                  <td>
                    {order.shopify_created_at
                      ? new Date(order.shopify_created_at).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
                    {order.currency} {order.total_price?.toFixed(2)}
                  </td>
                  <td>
                    <Badge variant={getStatusVariant(order.financial_status)}>
                      {order.financial_status || "Unknown"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="brutal-card"
          style={{
            padding: "48px",
            textAlign: "center",
            color: "var(--color-text-muted)",
          }}
        >
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>📦</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, marginBottom: "8px" }}>
            No orders yet
          </div>
          <div style={{ fontSize: "14px" }}>
            Connect a Shopify store and sync your orders to get started.
          </div>
          <Link
            href="/dashboard/stores"
            className="brutal-btn brutal-btn-accent"
            style={{ display: "inline-flex", marginTop: "20px", textDecoration: "none" }}
          >
            Connect a Store →
          </Link>
        </div>
      )}

      <style>{`.add-store-card:hover { background: var(--color-lavender) !important; }`}</style>
    </DashboardShell>
  );
}
