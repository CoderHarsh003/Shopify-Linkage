import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { store_id } = await request.json();

  if (!store_id) {
    return NextResponse.json({ error: "store_id required" }, { status: 400 });
  }

  // Verify store belongs to this user
  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("vault_secret_id")
    .eq("id", store_id)
    .eq("user_id", user.id)
    .single();

  if (storeError || !store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  // Delete Vault secret if present
  if (store.vault_secret_id) {
    const serviceSupabase = await createServiceClient();
    await serviceSupabase
      .from("vault.secrets")
      .delete()
      .eq("id", store.vault_secret_id);
  }

  // Delete store (orders cascade via FK)
  const { error } = await supabase
    .from("stores")
    .delete()
    .eq("id", store_id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
