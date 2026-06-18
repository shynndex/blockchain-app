import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import type { MedicalRecordInsert, RecordType } from "@/types";

// ============================================
// GET /api/records
// List medical records with filters
// ============================================
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);

    const patientId = searchParams.get("patient_id");
    const doctorId = searchParams.get("doctor_id");
    const recordType = searchParams.get("record_type") as RecordType | null;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = (page - 1) * limit;

    let query = supabase
      .from("medical_records")
      .select(
        `
        *,
        patients!inner(id, full_name, wallet_address),
        doctors!inner(id, full_name, wallet_address, specialization)
        `,
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (patientId) {
      query = query.eq("patient_id", patientId);
    }
    if (doctorId) {
      query = query.eq("doctor_id", doctorId);
    }
    if (recordType) {
      query = query.eq("record_type", recordType);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("Error fetching records:", error);
      return NextResponse.json(
        { error: "Failed to fetch records", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ============================================
// POST /api/records
// Create a new medical record
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      patient_id,
      doctor_id,
      record_type,
      title,
      description,
      diagnosis,
      treatment,
      medications,
      lab_results,
      vital_signs,
      attachments,
    } = body;

    // Validation
    if (!patient_id || !doctor_id || !record_type || !title || !description) {
      return NextResponse.json(
        {
          error: "Missing required fields",
          required: ["patient_id", "doctor_id", "record_type", "title", "description"],
        },
        { status: 400 }
      );
    }

    const validRecordTypes: RecordType[] = [
      "visit",
      "lab_result",
      "prescription",
      "imaging",
      "vaccination",
      "inpatient",
    ];
    if (!validRecordTypes.includes(record_type)) {
      return NextResponse.json(
        {
          error: "Invalid record_type",
          validTypes: validRecordTypes,
        },
        { status: 400 }
      );
    }

    // Verify patient and doctor exist
    const supabase = await createClient();

    const { data: patient, error: patientError } = await supabase
      .from("patients")
      .select("id")
      .eq("id", patient_id)
      .single();

    if (patientError || !patient) {
      return NextResponse.json(
        { error: "Patient not found" },
        { status: 404 }
      );
    }

    const { data: doctor, error: doctorError } = await supabase
      .from("doctors")
      .select("id")
      .eq("id", doctor_id)
      .single();

    if (doctorError || !doctor) {
      return NextResponse.json(
        { error: "Doctor not found" },
        { status: 404 }
      );
    }

    // Insert record
    const recordInsert: MedicalRecordInsert = {
      patient_id,
      doctor_id,
      record_type,
      title,
      description,
      diagnosis,
      treatment,
      medications,
      lab_results,
      vital_signs,
      attachments,
    };

    const { data: record, error: insertError } = await supabase
      .from("medical_records")
      .insert(recordInsert)
      .select()
      .single();

    if (insertError) {
      console.error("Error creating record:", insertError);
      return NextResponse.json(
        { error: "Failed to create record", details: insertError.message },
        { status: 500 }
      );
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      wallet_address: body.doctor_wallet || "unknown",
      action: "create_record",
      record_id: record.id,
      metadata: { record_type, title },
    });

    return NextResponse.json({ data: record }, { status: 201 });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
