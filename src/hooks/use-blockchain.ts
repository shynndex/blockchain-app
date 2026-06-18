import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";

interface BlockchainRecord {
  index: number;
  hash: string;
  timestamp: number;
  record_type: string;
  block_explorer_url: string | null;
  timestamp_iso: string;
}

interface BlockchainRecordsResponse {
  wallet_address: string;
  record_count: number;
  records: BlockchainRecord[];
}

export function useBlockchainRecords(walletAddress: string | null) {
  const { data, error, isLoading, mutate } = useSWR<BlockchainRecordsResponse>(
    walletAddress
      ? `/api/blockchain/records/${walletAddress}`
      : null,
    fetcher,
    {
      revalidateOnFocus: true,
      refreshInterval: 30000, // Refresh every 30 seconds
    }
  );

  return {
    blockchainRecords: data?.records ?? [],
    recordCount: data?.record_count ?? 0,
    isLoading,
    isError: error,
    mutate,
  };
}

interface VerifyResponse {
  verified: boolean;
  record_id: string;
  checks: {
    local_hash_match: boolean;
    on_chain_match: boolean;
    recomputed_hash: string;
    stored_hash: string;
    tx_hash: string | null;
    block_explorer_url: string | null;
  };
  on_chain_record: {
    hash: string;
    timestamp: number;
    record_type: string;
    timestamp_iso: string;
  } | null;
  verification_timestamp: string;
}

export function useVerifyRecord(recordId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<VerifyResponse>(
    recordId ? `/api/blockchain/verify/${recordId}` : null,
    fetcher
  );

  return {
    verification: data ?? null,
    isLoading,
    isError: error,
    mutate,
  };
}

export async function storeRecordHash(params: {
  record_id: string;
  wallet_address: string;
  record_type: string;
}) {
  const res = await fetch("/api/blockchain/hash", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to store hash on blockchain");
  }
  return res.json();
}
