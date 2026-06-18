import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// ============================================
// POST /api/auth/wallet
// Verify wallet address and return user role
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { wallet_address } = body;

    // Validation
    if (!wallet_address) {
      return NextResponse.json(
        { error: "Missing wallet_address" },
        { status: 400 }
      );
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(wallet_address)) {
      return NextResponse.json(
        { error: "Invalid wallet address format" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const normalizedAddress = wallet_address.toLowerCase();

    // Check patients table
    const { data: patient } = await supabase
      .from("patients")
      .select("id, full_name, email, wallet_address")
      .eq("wallet_address", normalizedAddress)
      .single();

    if (patient) {
      // Create/update profile
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from("profiles").upsert(
          {
            id: user.id,
            wallet_address: normalizedAddress,
            role: "patient",
          },
          { onConflict: "id" }
        );
      }

      return NextResponse.json({
        data: {
          wallet_address: normalizedAddress,
          role: "patient",
          full_name: patient.full_name,
          id: patient.id,
        },
      });
    }

    // Check doctors table
    const { data: doctor } = await supabase
      .from("doctors")
      .select("id, full_name, email, wallet_address")
      .eq("wallet_address", normalizedAddress)
      .single();

    if (doctor) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from("profiles").upsert(
          {
            id: user.id,
            wallet_address: normalizedAddress,
            role: "doctor",
          },
          { onConflict: "id" }
        );
      }

      return NextResponse.json({
        data: {
          wallet_address: normalizedAddress,
          role: "doctor",
          full_name: doctor.full_name,
          id: doctor.id,
        },
      });
    }

    // Check admin wallet from environment
    const adminWallet = process.env.NEXT_PUBLIC_ADMIN_WALLET?.toLowerCase();
    if (adminWallet && normalizedAddress === adminWallet) {
      return NextResponse.json({
        data: {
          wallet_address: normalizedAddress,
          role: "admin",
          full_name: "Admin",
          id: "admin-001",
        },
      });
    }

    // Wallet not found - new user
    return NextResponse.json({
      data: {
        wallet_address: normalizedAddress,
        role: null,
        full_name: null,
        id: null,
        is_new_user: true,
      },
    });
  } catch (err) {
    console.error("Wallet auth error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
