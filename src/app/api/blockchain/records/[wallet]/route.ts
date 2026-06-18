import { NextRequest, NextResponse } from "next/server";
import { readContract } from "thirdweb";
import { emrContract } from "@/lib/thirdweb/contract";

interface RouteParams {
  params: Promise<{ wallet: string }>;
}

// ============================================
// GET /api/blockchain/records/[wallet]
// Get all blockchain records for a patient wallet
// ============================================
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { wallet } = await params;

    // Validate wallet address
    if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
      return NextResponse.json(
        { error: "Invalid wallet address format" },
        { status: 400 }
      );
    }

    // Read record count from contract
    const recordCount = await readContract({
      contract: emrContract,
      method: "getRecordCount",
      params: [wallet as `0x${string}`],
    });

    // Read all records from contract
    let records: {
      hash: string;
      timestamp: bigint;
      recordType: string;
    }[] = [];

    if (Number(recordCount) > 0) {
      const result = await readContract({
        contract: emrContract,
        method: "getPatientRecords",
        params: [wallet as `0x${string}`],
      });
      records = [...result];
    }

    // Format response
    const formattedRecords = records.map((record, index) => ({
      index,
      hash: record.hash,
      timestamp: Number(record.timestamp),
      record_type: record.recordType,
      block_explorer_url: null, // TX hash not available from contract
      timestamp_iso: new Date(Number(record.timestamp) * 1000).toISOString(),
    }));

    return NextResponse.json({
      wallet_address: wallet,
      record_count: Number(recordCount),
      records: formattedRecords,
    });
  } catch (err) {
    console.error("Error fetching blockchain records:", err);
    return NextResponse.json(
      { error: "Failed to fetch blockchain records", details: String(err) },
      { status: 500 }
    );
  }
}
