import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { readContract } from "thirdweb";
import { emrContract } from "@/lib/thirdweb/contract";

interface RouteParams {
  params: Promise<{ recordId: string }>;
}

// ============================================
// GET /api/blockchain/verify/[recordId]
// Verify record hash integrity against blockchain
// ============================================
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { recordId } = await params;
    const supabase = await createClient();

    // Fetch the record from database
    const { data: record, error: fetchError } = await supabase
      .from("medical_records")
      .select("*")
      .eq("id", recordId)
      .single();

    if (fetchError || !record) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }

    // Check if blockchain hash exists
    if (!record.blockchain_record_hash) {
      return NextResponse.json({
        verified: false,
        reason: "Record has not been stored on blockchain yet",
        record_id: recordId,
      });
    }

    // Recompute hash from record data
    const recordString = JSON.stringify({
      patient_id: record.patient_id,
      doctor_id: record.doctor_id,
      record_type: record.record_type,
      title: record.title,
      description: record.description,
      diagnosis: record.diagnosis,
      treatment: record.treatment,
      created_at: record.created_at,
    });

    const encoder = new TextEncoder();
    const data = encoder.encode(recordString);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = new Uint8Array(hashBuffer);
    const hashHex = Array.from(hashArray)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const recomputedHash = "0x" + hashHex.slice(0, 64);

    // Compare hashes
    const localHashMatches = recomputedHash === record.blockchain_record_hash;

    // Get patient wallet to check on-chain
    const { data: patient } = await supabase
      .from("patients")
      .select("wallet_address")
      .eq("id", record.patient_id)
      .single();

    let onChainMatch = false;
    let onChainRecord = null;

    if (patient?.wallet_address) {
      try {
        // Get records from blockchain
        const blockchainRecords = await readContract({
          contract: emrContract,
          method: "getPatientRecords",
          params: [patient.wallet_address as `0x${string}`],
        });

        // Find matching hash on chain
        const matchingRecord = blockchainRecords.find(
          (r) => r.hash === record.blockchain_record_hash
        );

        if (matchingRecord) {
          onChainMatch = true;
          onChainRecord = {
            hash: matchingRecord.hash,
            timestamp: Number(matchingRecord.timestamp),
            record_type: matchingRecord.recordType,
            timestamp_iso: new Date(
              Number(matchingRecord.timestamp) * 1000
            ).toISOString(),
          };
        }
      } catch (blockchainError) {
        console.error("Error reading blockchain:", blockchainError);
      }
    }

    const fullyVerified = localHashMatches && onChainMatch;

    return NextResponse.json({
      verified: fullyVerified,
      record_id: recordId,
      checks: {
        local_hash_match: localHashMatches,
        on_chain_match: onChainMatch,
        recomputed_hash: recomputedHash,
        stored_hash: record.blockchain_record_hash,
        tx_hash: record.blockchain_tx_hash,
        block_explorer_url: record.blockchain_tx_hash
          ? `https://sepolia.etherscan.io/tx/${record.blockchain_tx_hash}`
          : null,
      },
      on_chain_record: onChainRecord,
      verification_timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Verification error:", err);
    return NextResponse.json(
      { error: "Failed to verify record", details: String(err) },
      { status: 500 }
    );
  }
}
