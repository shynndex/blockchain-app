import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import type { Patient } from "@/types";

interface PatientsResponse {
  data: Patient[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function usePatients(params?: {
  page?: number;
  limit?: number;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));

  const queryString = searchParams.toString();
  const url = `/api/patients${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading, mutate } = useSWR<PatientsResponse>(
    url,
    fetcher,
    {
      revalidateOnFocus: true,
    }
  );

  return {
    patients: data?.data ?? [],
    pagination: data?.pagination,
    isLoading,
    isError: error,
    mutate,
  };
}
