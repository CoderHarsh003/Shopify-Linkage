import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { shop_domain, access_token, shop_name } = await request.json();

  if (!shop_domain || !access_token) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const domain = shop_domain.replace(/^https?:\/\//, "").replace(/\/$/, "").trim();

  try {
    // Use service client to write to Vault
    const serviceSupabase = await createServiceClient();

    // Store token in Vault
    const { data: vaultData, error: vaultError } = await serviceSupabase.rpc(
      "vault_create_secret",
      {
        secret: access_token,
        name: `${user.id}_${domain}`,
      }
    );

    let vaultId: string | null = null;

    if (vaultError || !vaultData) {
      // Vault might not be enabled — store without vault for now
      console.warn("Vault not available, will store store without token encryption:", vaultError?.message);
      vaultId = null;
    } else {
      vaultId = vaultData;
    }

    // Insert store record
    const { data: storeData, error: storeError } = await supabase
      .from("stores")
      .upsert({
        user_id: user.id,
        shop_domain: domain,
        shop_name: shop_name || domain,
        vault_secret_id: vaultId,
        is_active: true,
        order_count: 0,
      })
      .select()
      .single();

    if (storeError) {
      return NextResponse.json({ error: storeError.message }, { status: 500 });
    }

    // Trigger initial sync in the background (fire and forget)
    // App URL must be set for this to work
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    fetch(`${appUrl}/api/shopify/sync?storeId=${storeData.id}`, {
      headers: { Cookie: request.headers.get("cookie") || "" },
    }).catch(console.error);

    return NextResponse.json({ success: true, store_id: storeData.id });
  } catch (err) {
    console.error("Connect error:", err);
    return NextResponse.json({ error: "Failed to connect store" }, { status: 500 });
  }
}
