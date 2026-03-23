"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import DashboardShell from "@/components/layout/DashboardShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { addToast } from "@/components/ui/Toast";

interface Store {
  id: string;
  shop_name: string | null;
  shop_domain: string;
  vault_secret_id: string | null;
  last_synced_at: string | null;
  order_count: number;
  is_active: boolean;
  created_at: string;
}

function timeAgo(date: string | null) {
  if (!date) return "Never";
  const secs = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (secs < 60) return `${secs}s ago`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectOpen, setConnectOpen] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);

  // Connect store form state
  const [step, setStep] = useState(1);
  const [shopDomain, setShopDomain] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [shopName, setShopName] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");
  const [tutorialExpanded, setTutorialExpanded] = useState(false);

  async function fetchStores() {
    const supabase = createClient();
    const { data } = await supabase
      .from("stores")
      .select("*")
      .order("created_at", { ascending: false });
    setStores(data || []);
    setLoading(false);
  }

  useEffect(() => { fetchStores(); }, []);

  async function handleVerify() {
    setConnecting(true);
    setConnectError("");
    try {
      const res = await fetch("/api/shopify/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shop_domain: shopDomain, access_token: accessToken }),
      });
      const data = await res.json();
      if (data.valid) {
        setShopName(data.shop_name);
        // Automatically proceed to connect after successful verification
        handleConnect(data.shop_name);
      } else {
        setConnectError(data.error || "Invalid token or domain");
        setConnecting(false);
      }
    } catch {
      setConnectError("Network error. Please try again.");
      setConnecting(false);
    }
  }

  async function handleConnect(verifiedShopName: string) {
    setConnecting(true);
    setConnectError("");
    try {
      const res = await fetch("/api/shopify/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          shop_domain: shopDomain, 
          access_token: accessToken, 
          shop_name: verifiedShopName 
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast("Store connected! Initial sync started.", "success");
        setConnectOpen(false);
        setStep(1);
        setShopDomain("");
        setAccessToken("");
        fetchStores();
      } else {
        setConnectError(data.error || "Failed to connect store");
      }
    } catch {
      setConnectError("Network error. Please try again.");
    }
    setConnecting(false);
  }

  async function handleSync(storeId: string) {
    setSyncingId(storeId);
    try {
      const res = await fetch(`/api/shopify/sync?storeId=${storeId}`);
      const data = await res.json();
      if (data.synced !== undefined) {
        addToast(`Synced ${data.synced} orders`, "success");
        fetchStores();
      } else {
        addToast("Sync failed: " + (data.error || "Unknown error"), "error");
      }
    } catch {
      addToast("Network error during sync", "error");
    }
    setSyncingId(null);
  }

  async function handleDisconnect(storeId: string) {
    if (!confirm("Disconnect this store? All its order data will be deleted.")) return;
    setDisconnectingId(storeId);
    await fetch("/api/shopify/disconnect", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store_id: storeId }),
    });
    addToast("Store disconnected", "info");
    setDisconnectingId(null);
    fetchStores();
  }

  function openConnect() {
    setConnectOpen(true);
    setStep(1);
    setShopDomain("");
    setAccessToken("");
    setConnectError("");
  }

  return (
    <DashboardShell
      title="Stores"
      action={
        <Button variant="accent" onClick={openConnect}>
          + Connect Store
        </Button>
      }
    >
      {loading ? (
        <p style={{ color: "var(--color-text-muted)" }}>Loading stores…</p>
      ) : stores.length === 0 ? (
        <div className="brutal-card" style={{ padding: "48px", textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, marginBottom: "8px" }}>No stores connected</div>
          <p style={{ fontSize: "14px", color: "var(--color-text-muted)", marginBottom: "20px" }}>Connect your first Shopify store to get started.</p>
          <Button variant="accent" onClick={openConnect}>Connect a Store →</Button>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px", marginBottom: "32px" }}>
            {stores.map((store) => (
              <div key={store.id} className="brutal-card" style={{ padding: "24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, marginBottom: "4px" }}>
                      {store.shop_name || store.shop_domain}
                    </h3>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-text-muted)" }}>
                      {store.shop_domain}
                    </div>
                  </div>
                  <Badge variant="connected">Connected</Badge>
                </div>
                <div style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "16px" }}>
                  Last synced: <strong>{timeAgo(store.last_synced_at)}</strong> · <span style={{ fontFamily: "var(--font-mono)" }}>{store.order_count}</span> orders
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    loading={syncingId === store.id}
                    onClick={() => handleSync(store.id)}
                  >
                    ↺ Sync now
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    loading={disconnectingId === store.id}
                    onClick={() => handleDisconnect(store.id)}
                    style={{ borderColor: "var(--color-coral)", color: "var(--color-coral)" }}
                  >
                    Disconnect
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Banner CTA */}
          <div
            className="brutal-card"
            style={{ padding: "32px", background: "var(--color-yellow)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}
          >
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700 }}>Connect another store</div>
              <div style={{ fontSize: "14px", color: "#333", marginTop: "4px" }}>
                You can connect as many Shopify stores as you need.
              </div>
            </div>
            <Button variant="primary" onClick={openConnect}>
              + Add Store →
            </Button>
          </div>
        </>
      )}

      {/* Connect Store Modal */}
      <Modal isOpen={connectOpen} onClose={() => setConnectOpen(false)} title="Connect a Shopify Store">
        {/* Step indicator */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "28px" }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{
              width: "28px", height: "28px",
              background: step >= s ? "#000" : "#eee",
              color: step >= s ? "#fff" : "#000",
              border: "2px solid #000",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "12px", fontWeight: 700,
            }}>
              {s}
            </div>
          ))}
          <span style={{ fontSize: "13px", color: "var(--color-text-muted)", marginLeft: "8px", alignSelf: "center" }}>
            Step {step} of 3
          </span>
        </div>

        {connectError && (
          <div style={{ background: "var(--color-coral)", border: "2px solid #000", padding: "10px 14px", fontSize: "13px", fontWeight: 500, marginBottom: "16px" }}>
            {connectError}
          </div>
        )}

        {/* Step 1 — Domain */}
        {step === 1 && (
          <div>
            <p style={{ fontSize: "14px", marginBottom: "20px", color: "var(--color-text-muted)" }}>
              Enter your Shopify store domain.
            </p>
            <Input
              id="shop-domain"
              label="Store domain"
              placeholder="your-store.myshopify.com"
              value={shopDomain}
              onChange={(e) => setShopDomain(e.target.value)}
              hint="Without https://"
            />
            <Button
              variant="primary"
              style={{ width: "100%", marginTop: "20px" }}
              onClick={() => { if (shopDomain) setStep(2); }}
              disabled={!shopDomain}
            >
              Next →
            </Button>
          </div>
        )}

        {/* Step 2 — Tutorial */}
        {step === 2 && (
          <div>
            <div style={{ background: "#0A0A0A", color: "#fff", border: "2px solid #000", padding: "20px", fontFamily: "var(--font-mono)", fontSize: "13px", lineHeight: 1.8, marginBottom: "20px" }}>
              <div style={{ color: "var(--color-lime)", marginBottom: "8px" }}>// How to get your access token</div>
              <div><span style={{ color: "var(--color-yellow)" }}>01</span> Shopify Admin → Settings → Apps</div>
              <div><span style={{ color: "var(--color-yellow)" }}>02</span> Click "Develop apps" → "Create an app"</div>
              <div><span style={{ color: "var(--color-yellow)" }}>03</span> Name it "OrderSync", then click "Configure"</div>
              <div><span style={{ color: "var(--color-yellow)" }}>04</span> Enable permission: <span style={{ color: "var(--color-sky)" }}>read_orders</span></div>
              <div><span style={{ color: "var(--color-yellow)" }}>05</span> Click "API credentials" → "Install app"</div>
              <div><span style={{ color: "var(--color-yellow)" }}>06</span> "Reveal token once" → starts with <span style={{ color: "var(--color-coral)" }}>shpat_</span></div>
              <div style={{ color: "#888", marginTop: "8px" }}>⚠ Copy it immediately — shown only once!</div>
            </div>

            {/* Troubleshooting */}
            <button
              onClick={() => setTutorialExpanded(!tutorialExpanded)}
              style={{ background: "none", border: "none", color: "var(--color-text-muted)", fontSize: "13px", cursor: "pointer", fontFamily: "var(--font-body)", marginBottom: tutorialExpanded ? "16px" : "20px", display: "flex", alignItems: "center", gap: "6px" }}
            >
              {tutorialExpanded ? "▲" : "▼"} Something not working?
            </button>

            {tutorialExpanded && (
              <div style={{ border: "2px solid #000", padding: "16px", marginBottom: "20px", fontSize: "13px", lineHeight: 1.8 }}>
                <div><strong>Invalid token</strong> — Copy the full token including the <code style={{ fontFamily: "var(--font-mono)", background: "#eee", padding: "1px 4px" }}>shpat_</code> prefix</div>
                <div><strong>Insufficient permissions</strong> — Re-check Step 04: <code style={{ fontFamily: "var(--font-mono)", background: "#eee", padding: "1px 4px" }}>read_orders</code> must be enabled</div>
                <div><strong>Token not visible</strong> — Delete the app and redo from Step 02 (token can only be revealed once)</div>
                <div><strong>Domain error</strong> — Enter it as <code style={{ fontFamily: "var(--font-mono)", background: "#eee", padding: "1px 4px" }}>your-store.myshopify.com</code> without https://</div>
              </div>
            )}

            <div style={{ display: "flex", gap: "10px" }}>
              <Button variant="ghost" onClick={() => setStep(1)} style={{ flex: 1 }}>← Back</Button>
              <Button variant="primary" onClick={() => setStep(3)} style={{ flex: 1 }}>Got my token →</Button>
            </div>
          </div>
        )}

        {/* Step 3 — Token */}
        {step === 3 && (
          <div>
            <p style={{ fontSize: "14px", marginBottom: "20px", color: "var(--color-text-muted)" }}>
              Paste your Admin API access token below.
            </p>
            <Input
              id="access-token"
              label="Admin API access token"
              type="password"
              placeholder="shpat_xxxxxxxxxxxxxxxxxxxx"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
            />
            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <Button variant="ghost" onClick={() => setStep(2)} style={{ flex: 1 }}>← Back</Button>
              <Button
                variant="accent"
                loading={connecting}
                onClick={handleVerify}
                disabled={!accessToken}
                style={{ flex: 2 }}
              >
                Verify & Connect →
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
