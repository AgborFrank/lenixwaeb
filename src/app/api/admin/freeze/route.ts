import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { cache } from "@/lib/cache";
import { createServiceRoleClient } from "@/utils/supabase/server";

const freezeSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  tokenSymbol: z.string().min(1).max(10),
  network: z.string().min(1).max(20),
  action: z.enum(["freeze", "unfreeze"]),
  reason: z.string().min(1, "A reason/purpose is required").max(500).optional(),
  feeAmount: z
    .string()
    .refine((val) => !val || (!isNaN(parseFloat(val)) && parseFloat(val) > 0), "Fee amount must be a positive number")
    .optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const supabase = createServiceRoleClient();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      // Recent freeze/unfreeze activity across all users
      const { data: events, error } = await supabase
        .from("account_freeze_events")
        .select("id, user_id, token_symbol, network, action, reason, fee_amount, fee_currency, fee_tx_hash, actor, created_at")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) {
        return NextResponse.json({ error: "Failed to fetch freeze events" }, { status: 500 });
      }
      return NextResponse.json({ events: events || [] });
    }

    const { data: balances, error } = await supabase
      .from("user_balances")
      .select("id, token_symbol, network, balance, admin_balance, is_frozen, freeze_reason, freeze_fee_amount, freeze_fee_currency, frozen_at")
      .eq("user_id", userId);

    if (error) {
      return NextResponse.json({ error: "Failed to fetch balances" }, { status: 500 });
    }

    const deduped = new Map<string, (typeof balances)[number]>();
    for (const row of balances || []) {
      const key = `${row.token_symbol?.toUpperCase()}:${row.network?.toLowerCase()}`;
      const existing = deduped.get(key);
      if (!existing || (!existing.is_frozen && row.is_frozen)) {
        deduped.set(key, row);
      }
    }

    return NextResponse.json({ balances: Array.from(deduped.values()) });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin freeze GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Freeze or unfreeze a specific asset for a user. Freezing requires a stated reason and,
 *  optionally, a BTC fee amount the user must deposit to their own BTC wallet before the
 *  asset auto-unfreezes (checked against incoming deposits in /api/btc/deposits). */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const supabase = createServiceRoleClient();

    const body = await request.json();
    const parsed = freezeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || "Invalid request" }, { status: 400 });
    }

    const { userId, tokenSymbol, network, action, reason, feeAmount } = parsed.data;

    const normalizedSymbol = tokenSymbol.trim().toUpperCase();
    const normalizedNetwork = network.trim().toLowerCase();

    if (action === "freeze" && !reason) {
      return NextResponse.json({ error: "A reason/purpose is required to freeze an asset" }, { status: 400 });
    }

    const { data: wallets } = await supabase
      .from("user_wallets")
      .select("id, ethereum_address")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    const primaryWallet = wallets?.[0];
    if (!primaryWallet) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { data: allUserBalances, error: fetchBalError } = await supabase
      .from("user_balances")
      .select("id, is_frozen, token_symbol, network")
      .eq("user_id", userId);

    if (fetchBalError) {
      console.error("Freeze balance query error:", fetchBalError);
      return NextResponse.json({ error: "Failed to query balance records" }, { status: 500 });
    }

    const matchingBalances = (allUserBalances || []).filter(
      (b) =>
        b.token_symbol?.toUpperCase() === normalizedSymbol &&
        b.network?.toLowerCase() === normalizedNetwork,
    );

    const now = new Date().toISOString();
    let targetBalanceIds = matchingBalances.map((b) => b.id);

    if (targetBalanceIds.length === 0) {
      if (action === "unfreeze") {
        return NextResponse.json({ error: "No balance record found for this asset" }, { status: 404 });
      }
      const { data: created, error: insertError } = await supabase
        .from("user_balances")
        .insert({
          user_id: userId,
          wallet_id: primaryWallet.id,
          token_symbol: normalizedSymbol,
          network: normalizedNetwork,
          balance: "0",
          admin_balance: 0,
          usd_value: 0,
          last_updated: now,
        })
        .select("id")
        .single();
      if (insertError || !created) {
        console.error("Freeze balance insert error:", insertError);
        return NextResponse.json({ error: "Failed to create balance record" }, { status: 500 });
      }
      targetBalanceIds = [created.id];
    }

    const updatePayload =
      action === "freeze"
        ? {
            is_frozen: true,
            freeze_reason: reason,
            freeze_fee_amount: feeAmount || null,
            freeze_fee_currency: "BTC",
            frozen_at: now,
            frozen_by: admin.id,
          }
        : {
            is_frozen: false,
            freeze_reason: null,
            freeze_fee_amount: null,
            freeze_fee_currency: null,
            frozen_at: null,
            frozen_by: null,
          };

    const { error: updateError } = await supabase
      .from("user_balances")
      .update(updatePayload)
      .in("id", targetBalanceIds);

    if (updateError) {
      console.error("Freeze update error:", updateError);
      return NextResponse.json({ error: "Failed to update freeze state" }, { status: 500 });
    }

    for (const wallet of wallets || []) {
      if (wallet.ethereum_address) {
        cache.delete(`portfolio_${wallet.ethereum_address.toLowerCase()}`);
      }
    }

    await supabase.from("account_freeze_events").insert({
      user_id: userId,
      balance_id: targetBalanceIds[0],
      token_symbol: normalizedSymbol,
      network: normalizedNetwork,
      action,
      reason: reason || null,
      fee_amount: feeAmount || null,
      fee_currency: feeAmount ? "BTC" : null,
      actor: `admin:${admin.id}`,
      created_at: now,
    });

    return NextResponse.json({ success: true, action, tokenSymbol: normalizedSymbol, network: normalizedNetwork });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin freeze POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
