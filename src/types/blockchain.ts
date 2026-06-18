export type UserRole = "admin" | "doctor" | "patient";

export interface AppUser {
  id: string;
  wallet_address: string;
  role: UserRole;
}

export interface ConsentRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  consent_type: ConsentType;
  granted: boolean;
  expires_at?: string;
  blockchain_tx_hash?: string;
  created_at: string;
  updated_at: string;
}

export type ConsentType = "view_records" | "edit_records" | "share_records";

export interface ConsentRecordInsert {
  patient_id: string;
  doctor_id: string;
  consent_type: ConsentType;
  granted: boolean;
  expires_at?: string;
  blockchain_tx_hash?: string;
}

export interface AuditLog {
  id: string;
  wallet_address: string;
  action: AuditAction;
  record_id?: string;
  blockchain_tx_hash?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export type AuditAction =
  | "create_record"
  | "update_record"
  | "grant_consent"
  | "revoke_consent"
  | "view_record"
  | "login";

export interface AuditLogInsert {
  wallet_address: string;
  action: AuditAction;
  record_id?: string;
  blockchain_tx_hash?: string;
  metadata?: Record<string, unknown>;
}

export interface BlockchainRecordHash {
  hash: string;
  timestamp: number;
  recordType: string;
}

export interface BlockchainConsent {
  granted: boolean;
  expiresAt: number;
  consentType: string;
}

export const CONSENT_TYPE_LABELS: Record<ConsentType, { vi: string; en: string }> = {
  view_records: { vi: "Xem hồ sơ", en: "View Records" },
  edit_records: { vi: "Chỉnh sửa hồ sơ", en: "Edit Records" },
  share_records: { vi: "Chia sẻ hồ sơ", en: "Share Records" },
};

export const CONSENT_DURATIONS = [
  { label: "30 ngày", en: "30 Days", days: 30 },
  { label: "90 ngày", en: "90 Days", days: 90 },
  { label: "1 năm", en: "1 Year", days: 365 },
  { label: "Không hết hạn", en: "No Expiry", days: 0 },
] as const;
