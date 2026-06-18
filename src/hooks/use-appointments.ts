import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import type { Appointment } from "@/types";

interface AppointmentsResponse {
  data: Appointment[];
}

export function useAppointments(params?: {
  patient_id?: string;
  doctor_id?: string;
  status?: string;
  date?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.patient_id) searchParams.set("patient_id", params.patient_id);
  if (params?.doctor_id) searchParams.set("doctor_id", params.doctor_id);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.date) searchParams.set("date", params.date);

  const queryString = searchParams.toString();
  const url = `/api/appointments${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading, mutate } = useSWR<AppointmentsResponse>(
    url,
    fetcher,
    {
      revalidateOnFocus: true,
    }
  );

  return {
    appointments: data?.data ?? [],
    isLoading,
    isError: error,
    mutate,
  };
}

export async function createAppointment(appointment: {
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  reason?: string;
}) {
  const res = await fetch("/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(appointment),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create appointment");
  }
  return res.json();
}

export async function updateAppointment(
  id: string,
  updates: {
    status?: string;
    notes?: string;
  }
) {
  const res = await fetch(`/api/appointments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to update appointment");
  }
  return res.json();
}
