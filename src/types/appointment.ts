export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  blockchain_tx_hash?: string;
  created_at: string;
  updated_at: string;
}

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface AppointmentInsert {
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  status?: AppointmentStatus;
  reason?: string;
  notes?: string;
  blockchain_tx_hash?: string;
}

export type AppointmentUpdate = Partial<
  Omit<AppointmentInsert, "patient_id" | "doctor_id">
>;

export const APPOINTMENT_STATUS_LABELS: Record<
  AppointmentStatus,
  { vi: string; en: string; color: string }
> = {
  pending: { vi: "Chờ xác nhận", en: "Pending", color: "text-yellow-600 bg-yellow-50" },
  confirmed: { vi: "Đã xác nhận", en: "Confirmed", color: "text-blue-600 bg-blue-50" },
  completed: { vi: "Hoàn thành", en: "Completed", color: "text-green-600 bg-green-50" },
  cancelled: { vi: "Đã hủy", en: "Cancelled", color: "text-red-600 bg-red-50" },
};
