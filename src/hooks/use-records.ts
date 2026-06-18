import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import type { MedicalRecord, RecordType } from "@/types";

interface RecordsResponse {
  data: MedicalRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function useMedicalRecords(params?: {
  patient_id?: string;
  doctor_id?: string;
  record_type?: RecordType;
  page?: number;
  limit?: number;
}) {
  const searchParams = new URLSearchParams();
  if (params?.patient_id) searchParams.set("patient_id", params.patient_id);
  if (params?.doctor_id) searchParams.set("doctor_id", params.doctor_id);
  if (params?.record_type) searchParams.set("record_type", params.record_type);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));

  const queryString = searchParams.toString();
  const url = `/api/records${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading, mutate } = useSWR<RecordsResponse>(
    url,
    fetcher,
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
    }
  );

  return {
    records: data?.data ?? [],
    pagination: data?.pagination,
    isLoading,
    isError: error,
    mutate,
  };
}

export function useMedicalRecord(id: string | null) {
  const { data, error, isLoading } = useSWR<{ data: MedicalRecord }>(
    id ? `/api/records/${id}` : null,
    fetcher
  );

  return {
    record: data?.data ?? null,
    isLoading,
    isError: error,
  };
}

export async function createMedicalRecord(record: {
  patient_id: string;
  doctor_id: string;
  record_type: RecordType;
  title: string;
  description: string;
  diagnosis?: string;
  treatment?: string;
  medications?: Array<{ name: string; dosage: string; frequency: string; duration: string }>;
  doctor_wallet?: string;
}) {
  const res = await fetch("/api/records", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create record");
  }
  return res.json();
}

export async function updateMedicalRecord(
  id: string,
  updates: Partial<{
    record_type: RecordType;
    title: string;
    description: string;
    diagnosis: string;
    treatment: string;
    blockchain_tx_hash: string;
    blockchain_record_hash: string;
  }>,
  doctorWallet?: string
) {
  const res = await fetch(`/api/records/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...updates, doctor_wallet: doctorWallet }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update record");
  }
  return res.json();
}

export async function deleteMedicalRecord(id: string) {
  const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to delete record");
  }
  return res.json();
}
