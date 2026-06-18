import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { MedicalRecordUpdate, RecordType } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// ============================================
// GET /api/records/[id]
// Get a single medical record by ID
// ============================================
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("medical_records")
      .select(
        `
        *,
        patients!inner(id, full_name, wallet_address, date_of_birth, gender),
        doctors!inner(id, full_name, wallet_address, specialization, hospital)
        `
      )
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ============================================
// PUT /api/records/[id]
// Update a medical record
// ============================================
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = await createClient();

    // Check record exists
    const { data: existing } = await supabase
      .from("medical_records")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }

    // Validate record_type if provided
    if (body.record_type) {
      const validRecordTypes: RecordType[] = [
        "visit",
        "lab_result",
        "prescription",
        "imaging",
        "vaccination",
        "inpatient",
      ];
      if (!validRecordTypes.includes(body.record_type)) {
        return NextResponse.json(
          { error: "Invalid record_type", validTypes: validRecordTypes },
          { status: 400 }
        );
      }
    }

    // Build update payload (only allowed fields)
    const updateData: MedicalRecordUpdate = {};
    const allowedFields = [
      "record_type",
      "title",
      "description",
      "diagnosis",
      "treatment",
      "medications",
      "lab_results",
      "vital_signs",
      "attachments",
      "blockchain_tx_hash",
      "blockchain_record_hash",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (updateData as Record<string, unknown>)[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update" },
        { status: 400 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("medical_records")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating record:", updateError);
      return NextResponse.json(
        { error: "Failed to update record", details: updateError.message },
        { status: 500 }
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      wallet_address: body.doctor_wallet || "unknown",
      action: "update_record",
      record_id: id,
      metadata: { updated_fields: Object.keys(updateData) },
    });

    return NextResponse.json({ data: updated });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ============================================
// DELETE /api/records/[id]
// Delete a medical record
// ============================================
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Check record exists
    const { data: existing } = await supabase
      .from("medical_records")
      .select("id")
      .eq("id", id)
      .single();

    if (!existing) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }

    const { error: deleteError } = await supabase
      .from("medical_records")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("Error deleting record:", deleteError);
      return NextResponse.json(
        { error: "Failed to delete record", details: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Record deleted successfully" });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
