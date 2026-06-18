import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface RegisterBody {
  wallet_address: string;
  role: "patient" | "doctor";
  full_name: string;
  date_of_birth?: string;
  gender?: string;
  specialization?: string;
  license_number?: string;
  hospital?: string;
  phone?: string;
  email?: string;
}

// ============================================
// POST /api/auth/register
// Register new patient or doctor
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body: RegisterBody = await request.json();
    const {
      wallet_address,
      role,
      full_name,
      date_of_birth,
      gender,
      specialization,
      license_number,
      hospital,
      phone,
      email,
    } = body;

    // Validation
    if (!wallet_address || !role || !full_name) {
      return NextResponse.json(
        {
          error: "Missing required fields",
          required: ["wallet_address", "role", "full_name"],
        },
        { status: 400 }
      );
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(wallet_address)) {
      return NextResponse.json(
        { error: "Invalid wallet address format" },
        { status: 400 }
      );
    }

    if (!["patient", "doctor"].includes(role)) {
      return NextResponse.json(
        { error: "Role must be 'patient' or 'doctor'" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const normalizedAddress = wallet_address.toLowerCase();

    // Check if wallet already exists
    const { data: existingPatient } = await supabase
      .from("patients")
      .select("id")
      .eq("wallet_address", normalizedAddress)
      .single();

    const { data: existingDoctor } = await supabase
      .from("doctors")
      .select("id")
      .eq("wallet_address", normalizedAddress)
      .single();

    if (existingPatient || existingDoctor) {
      return NextResponse.json(
        { error: "Wallet address already registered" },
        { status: 409 }
      );
    }

    // Get current auth user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    let recordId: string;

    if (role === "patient") {
      const { data, error } = await supabase
        .from("patients")
        .insert({
          wallet_address: normalizedAddress,
          full_name,
          date_of_birth: date_of_birth || "2000-01-01",
          gender: gender || "Nam",
          phone,
          email,
        })
        .select("id")
        .single();

      if (error) {
        console.error("Error creating patient:", error);
        return NextResponse.json(
          { error: "Failed to create patient profile" },
          { status: 500 }
        );
      }

      recordId = data.id;
    } else {
      // Doctor
      const { data, error } = await supabase
        .from("doctors")
        .insert({
          wallet_address: normalizedAddress,
          full_name,
          specialization: specialization || "Tổng quát",
          license_number: license_number || `VN-${Date.now()}`,
          hospital,
          phone,
          email,
        })
        .select("id")
        .single();

      if (error) {
        console.error("Error creating doctor:", error);
        return NextResponse.json(
          { error: "Failed to create doctor profile" },
          { status: 500 }
        );
      }

      recordId = data.id;
    }

    // Create/update profile
    await supabase.from("profiles").upsert(
      {
        id: user.id,
        wallet_address: normalizedAddress,
        role,
      },
      { onConflict: "id" }
    );

    // Create audit log
    await supabase.from("audit_logs").insert({
      wallet_address: normalizedAddress,
      action: "login",
      metadata: { method: "registration", role },
    });

    return NextResponse.json({
      data: {
        id: recordId,
        wallet_address: normalizedAddress,
        role,
        full_name,
      },
    });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
