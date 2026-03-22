import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

const SHOPIFY_API_VERSION = "2024-01";
const RATE_LIMIT_DELAY = 500; // ms between paginated requests

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const storeId = request.nextUrl.searchParams.get("storeId");
  if (!storeId) {
    return NextResponse.json({ error: "storeId required" }, { status: 400 });
  }

  // Verify store belongs to this user
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("*")
    .eq("id", storeId)
    .eq("user_id", user.id)
    .single();

  if (storeError || !store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  // Get the access token from Vault (or fall back)
  let accessToken: string | null = null;

  if (store.vault_secret_id) {
    const serviceSupabase = await createServiceClient();
    const { data: vaultData } = await serviceSupabase
      .from("vault.decrypted_secrets")
      .select("decrypted_secret")
      .eq("id", store.vault_secret_id)
      .single();
    accessToken = vaultData?.decrypted_secret || null;
  }

  if (!accessToken) {
    return NextResponse.json(
      { error: "Access token not found. Please reconnect the store." },
      { status: 400 }
    );
  }

  const domain = store.shop_domain;
  const isFullSync = !store.last_synced_at;
  const updatedAtMin = isFullSync ? null : store.last_synced_at;

  let totalSynced = 0;
  let pageInfo: string | null = null;
  let hasMore = true;

  while (hasMore) {
    let url = `https://${domain}/admin/api/${SHOPIFY_API_VERSION}/orders.json?limit=250&status=any`;
    if (updatedAtMin) url += `&updated_at_min=${updatedAtMin}`;
    if (pageInfo) url += `&page_info=${pageInfo}`;

    const shopifyRes = await fetch(url, {
      headers: {
        "X-Shopify-Access-Token": accessToken,
        "Content-Type": "application/json",
      },
    });

    if (!shopifyRes.ok) {
      return NextResponse.json(
        { error: `Shopify API error: ${shopifyRes.statusText}` },
        { status: 502 }
      );
    }

    const shopifyData = await shopifyRes.json();
    const orders: Record<string, unknown>[] = shopifyData.orders || [];

    if (orders.length === 0) break;

    // Upsert orders
    const ordersToUpsert = orders.map((o) => ({
      store_id: store.id,
      user_id: user.id,
      shopify_order_id: String(o.id),
      order_number: String(o.order_number),
      customer_name: o.customer
        ? `${(o.customer as Record<string, string>).first_name || ""} ${(o.customer as Record<string, string>).last_name || ""}`.trim()
        : null,
      customer_email: (o.customer as Record<string, string> | null)?.email || null,
      customer_phone: (o.customer as Record<string, string> | null)?.phone || null,
      total_price: parseFloat(String(o.total_price || 0)),
      currency: o.currency as string || "USD",
      financial_status: o.financial_status as string || null,
      fulfillment_status: o.fulfillment_status as string | null,
      line_items_count: Array.isArray(o.line_items) ? o.line_items.length : 0,
      shopify_created_at: o.created_at as string,
      raw_data: o,
    }));

    await supabase.from("orders").upsert(ordersToUpsert, {
      onConflict: "store_id,shopify_order_id",
    });

    totalSynced += orders.length;

    // Check for next page via Link header
    const linkHeader = shopifyRes.headers.get("Link");
    if (linkHeader && linkHeader.includes('rel="next"')) {
      const match = linkHeader.match(/page_info=([^>&"]+)[^>]*>;\s*rel="next"/);
      pageInfo = match ? match[1] : null;
    } else {
      hasMore = false;
    }

    if (hasMore) await sleep(RATE_LIMIT_DELAY);
  }

  // Update store metadata
  await supabase
    .from("stores")
    .update({
      last_synced_at: new Date().toISOString(),
      order_count: totalSynced,
    })
    .eq("id", storeId);

  return NextResponse.json({ synced: totalSynced, total: totalSynced });
}
