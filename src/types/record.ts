export type RecordType =
  | "visit"
  | "lab_result"
  | "prescription"
  | "imaging"
  | "vaccination"
  | "inpatient";

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface LabResult {
  test_name: string;
  value: number;
  unit: string;
  reference_range: string;
  is_normal: boolean;
}

export interface VitalSigns {
  blood_pressure?: string;
  heart_rate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
}

export interface Attachment {
  name: string;
  type: string;
  url: string;
}

export interface MedicalRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  record_type: RecordType;
  title: string;
  description: string;
  diagnosis?: string;
  treatment?: string;
  medications?: Medication[];
  lab_results?: LabResult[];
  vital_signs?: VitalSigns;
  attachments?: Attachment[];
  blockchain_tx_hash?: string;
  blockchain_record_hash?: string;
  created_at: string;
  updated_at: string;
}

export interface MedicalRecordInsert {
  patient_id: string;
  doctor_id: string;
  record_type: RecordType;
  title: string;
  description: string;
  diagnosis?: string;
  treatment?: string;
  medications?: Medication[];
  lab_results?: LabResult[];
  vital_signs?: VitalSigns;
  attachments?: Attachment[];
  blockchain_tx_hash?: string;
  blockchain_record_hash?: string;
}

export type MedicalRecordUpdate = Partial<
  Omit<MedicalRecordInsert, "patient_id" | "doctor_id">
>;

export const RECORD_TYPE_LABELS: Record<RecordType, { vi: string; en: string }> = {
  visit: { vi: "Phiếu khám", en: "Visit" },
  lab_result: { vi: "Kết quả xét nghiệm", en: "Lab Result" },
  prescription: { vi: "Đơn thuốc", en: "Prescription" },
  imaging: { vi: "Hình ảnh y tế", en: "Imaging" },
  vaccination: { vi: "Tiêm chủng", en: "Vaccination" },
  inpatient: { vi: "Bệnh án nội trú", en: "Inpatient" },
};
