export interface Patient {
  id: string;
  wallet_address: string;
  full_name: string;
  date_of_birth: string;
  gender: "Nam" | "Nữ" | "Khác";
  phone?: string;
  email?: string;
  address?: string;
  blood_type?: string;
  allergies?: string[];
  emergency_contact?: EmergencyContact;
  created_at: string;
  updated_at: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface PatientInsert {
  wallet_address: string;
  full_name: string;
  date_of_birth: string;
  gender: "Nam" | "Nữ" | "Khác";
  phone?: string;
  email?: string;
  address?: string;
  blood_type?: string;
  allergies?: string[];
  emergency_contact?: EmergencyContact;
}

export type PatientUpdate = Partial<PatientInsert>;
