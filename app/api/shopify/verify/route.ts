import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { shop_domain, access_token } = await request.json();

  if (!shop_domain || !access_token) {
    return NextResponse.json({ valid: false, error: "Missing required fields" });
  }

  // Normalize domain
  const domain = shop_domain
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "")
    .trim();

  try {
    const shopifyRes = await fetch(
      `https://${domain}/admin/api/2024-01/shop.json`,
      {
        headers: {
          "X-Shopify-Access-Token": access_token,
          "Content-Type": "application/json",
        },
      }
    );

    if (!shopifyRes.ok) {
      const text = await shopifyRes.text();
      if (shopifyRes.status === 401) {
        return NextResponse.json({ valid: false, error: "Invalid access token" });
      }
      if (shopifyRes.status === 404) {
        return NextResponse.json({ valid: false, error: "Store not found — check the domain" });
      }
      return NextResponse.json({ valid: false, error: `Shopify error: ${text}` });
    }

    const shopData = await shopifyRes.json();
    return NextResponse.json({
      valid: true,
      shop_name: shopData.shop?.name || domain,
    });
  } catch {
    return NextResponse.json({
      valid: false,
      error: "Could not connect to Shopify. Check the domain.",
    });
  }
}
