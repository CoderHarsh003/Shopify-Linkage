"use client";

import React, { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import DashboardShell from "@/components/layout/DashboardShell";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";

interface Order {
  id: string;
  order_number: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  total_price: number | null;
  currency: string | null;
  financial_status: string | null;
  fulfillment_status: string | null;
  shopify_created_at: string | null;
  store_id: string;
  raw_data: Record<string, unknown> | null;
}

interface Store {
  id: string;
  shop_name: string | null;
  shop_domain: string;
}

function getStatusVariant(status: string | null): "paid" | "pending" | "refunded" | "default" {
  switch (status?.toLowerCase()) {
    case "paid": return "paid";
    case "pending": return "pending";
    case "refunded": return "refunded";
    default: return "default";
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStore, setFilterStore] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const PAGE_SIZE = 25;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    let query = supabase
      .from("orders")
      .select("*")
      .order("shopify_created_at", { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    if (filterStore) query = query.eq("store_id", filterStore);
    if (filterStatus) query = query.eq("financial_status", filterStatus);
    if (search) {
      query = query.or(
        `order_number.ilike.%${search}%,customer_name.ilike.%${search}%`
      );
    }

    const { data } = await query;
    setOrders(data || []);
    setLoading(false);
  }, [page, filterStore, filterStatus, search]);

  useEffect(() => {
    const supabase = createClient();
    supabase.from("stores").select("id,shop_name,shop_domain").then(({ data }) =>
      setStores(data || [])
    );
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  function storeName(storeId: string) {
    const s = stores.find((s) => s.id === storeId);
    return s?.shop_name || s?.shop_domain || storeId.slice(0, 8);
  }

  return (
    <DashboardShell title="Orders">
      {/* Filter bar */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "24px",
          alignItems: "flex-end",
        }}
      >
        <div style={{ flex: "1 1 200px" }}>
          <Input
            id="search"
            label="Search"
            placeholder="Order # or customer name"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 500 }}>Store</label>
          <select
            value={filterStore}
            onChange={(e) => { setFilterStore(e.target.value); setPage(0); }}
            className="brutal-input"
            style={{ width: "180px" }}
          >
            <option value="">All stores</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>{s.shop_name || s.shop_domain}</option>
            ))}
          </select>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 500 }}>Status</label>
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(0); }}
            className="brutal-input"
            style={{ width: "160px" }}
          >
            <option value="">All statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ border: "3px solid #000", overflowX: "auto" }}>
        <table className="brutal-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Store</th>
              <th>Customer</th>
              <th>Date</th>
              <th style={{ textAlign: "right" }}>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "48px", color: "var(--color-text-muted)" }}>
                  Loading orders…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "48px", color: "var(--color-text-muted)" }}>
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  style={{ cursor: "pointer" }}
                >
                  <td>
                    <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
                      #{order.order_number}
                    </span>
                  </td>
                  <td style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
                    {storeName(order.store_id)}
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", gap: "12px", marginTop: "20px", alignItems: "center" }}>
        <button
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
          className="brutal-btn brutal-btn-ghost"
          style={{ padding: "8px 16px", fontSize: "13px", opacity: page === 0 ? 0.4 : 1 }}
        >
          ← Previous
        </button>
        <span style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
          Page {page + 1}
        </span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={orders.length < PAGE_SIZE}
          className="brutal-btn brutal-btn-ghost"
          style={{ padding: "8px 16px", fontSize: "13px", opacity: orders.length < PAGE_SIZE ? 0.4 : 1 }}
        >
          Next →
        </button>
      </div>

      {/* Order detail slide-in panel */}
      {selectedOrder && (
        <div
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            bottom: 0,
            width: "400px",
            background: "#fff",
            borderLeft: "3px solid #000",
            boxShadow: "-6px 0 0 #000",
            zIndex: 500,
            overflowY: "auto",
            padding: "32px 28px",
            animation: "slideIn 0.2s ease-out",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700 }}>
              Order #{selectedOrder.order_number}
            </h2>
            <button
              onClick={() => setSelectedOrder(null)}
              style={{ background: "none", border: "2px solid #000", width: "32px", height: "32px", cursor: "pointer", fontSize: "16px", fontWeight: 700 }}
            >
              ✕
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Status */}
            <div>
              <Badge variant={getStatusVariant(selectedOrder.financial_status)}>
                {selectedOrder.financial_status || "Unknown"}
              </Badge>
            </div>

            {/* Customer */}
            <div style={{ borderTop: "2px solid #000", paddingTop: "16px" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#555", marginBottom: "8px" }}>
                Customer
              </div>
              <div style={{ fontSize: "15px", fontWeight: 600 }}>{selectedOrder.customer_name || "—"}</div>
              <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>{selectedOrder.customer_email}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--color-text-muted)" }}>
                {selectedOrder.customer_phone}
              </div>
            </div>

            {/* Order details */}
            <div style={{ borderTop: "2px solid #000", paddingTop: "16px" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#555", marginBottom: "8px" }}>
                Details
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div><span style={{ fontSize: "12px", color: "#555" }}>Total</span><br />
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{selectedOrder.currency} {selectedOrder.total_price?.toFixed(2)}</span>
                </div>
                <div><span style={{ fontSize: "12px", color: "#555" }}>Fulfillment</span><br />
                  <span style={{ fontSize: "13px" }}>{selectedOrder.fulfillment_status || "Unfulfilled"}</span>
                </div>
                <div><span style={{ fontSize: "12px", color: "#555" }}>Date</span><br />
                  <span style={{ fontSize: "13px" }}>
                    {selectedOrder.shopify_created_at
                      ? new Date(selectedOrder.shopify_created_at).toLocaleDateString("en-IN", { dateStyle: "long" })
                      : "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Raw data */}
            {selectedOrder.raw_data && (
              <div style={{ borderTop: "2px solid #000", paddingTop: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#555", marginBottom: "8px" }}>
                  Line Items
                </div>
                {Array.isArray((selectedOrder.raw_data as { line_items?: unknown[] }).line_items) ? (
                  ((selectedOrder.raw_data as { line_items: { title: string; quantity: number; price: string }[] }).line_items).map((item, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee", fontSize: "13px" }}>
                      <span>{item.title}</span>
                      <span style={{ fontFamily: "var(--font-mono)" }}>×{item.quantity} · {item.price}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>No line items available</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </DashboardShell>
  );
}
