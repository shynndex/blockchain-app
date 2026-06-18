import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { emrContract } from "@/lib/thirdweb/contract";
import { prepareContractCall, sendTransaction, createThirdwebClient } from "thirdweb";
import { privateKeyAccount } from "thirdweb/wallets";

// ============================================
// POST /api/blockchain/hash
// Store a record hash on the blockchain
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { record_id, wallet_address, record_type } = body;

    // Validation
    if (!record_id || !wallet_address || !record_type) {
      return NextResponse.json(
        {
          error: "Missing required fields",
          required: ["record_id", "wallet_address", "record_type"],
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

    // Fetch the record to compute hash
    const supabase = await createClient();

    const { data: record, error: fetchError } = await supabase
      .from("medical_records")
      .select("*")
      .eq("id", record_id)
      .single();

    if (fetchError || !record) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }

    // Compute SHA-256 hash of the record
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

    // Convert to bytes32 (pad or truncate to 32 bytes)
    const bytes32Hash = ("0x" + hashHex.slice(0, 64)) as `0x${string}`;

    // Get deployer wallet for signing
    const deployerKey = process.env.DEPLOYER_PRIVATE_KEY;
    if (!deployerKey) {
      return NextResponse.json(
        { error: "Server configuration error: missing deployer key" },
        { status: 500 }
      );
    }

    // Send transaction to blockchain
    const transaction = prepareContractCall({
      contract: emrContract,
      method: "storeRecordHash",
      params: [bytes32Hash as `0x${string}`, record.record_type],
    });

    const client = createThirdwebClient({
      clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
    });

    const account = privateKeyAccount({
      client,
      privateKey: deployerKey as `0x${string}`,
    });

    const result = await sendTransaction({
      account,
      transaction,
    });

    // Update record with blockchain info
    const { error: updateError } = await supabase
      .from("medical_records")
      .update({
        blockchain_tx_hash: result.transactionHash,
        blockchain_record_hash: bytes32Hash,
      })
      .eq("id", record_id);

    if (updateError) {
      console.error("Error updating record with blockchain hash:", updateError);
    }

    // Create audit log
    await supabase.from("audit_logs").insert({
      wallet_address,
      action: "create_record",
      record_id,
      blockchain_tx_hash: result.transactionHash,
      metadata: { record_type, record_hash: bytes32Hash },
    });

    return NextResponse.json({
      data: {
        record_id,
        transaction_hash: result.transactionHash,
        record_hash: bytes32Hash,
        record_type,
        block_explorer_url: `https://sepolia.etherscan.io/tx/${result.transactionHash}`,
      },
    });
  } catch (err) {
    console.error("Blockchain hash storage error:", err);
    return NextResponse.json(
      { error: "Failed to store hash on blockchain", details: String(err) },
      { status: 500 }
    );
  }
}
