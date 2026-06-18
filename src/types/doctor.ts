export interface Doctor {
  id: string;
  wallet_address: string;
  full_name: string;
  specialization: string;
  license_number: string;
  hospital?: string;
  phone?: string;
  email?: string;
  created_at: string;
}

export interface DoctorInsert {
  wallet_address: string;
  full_name: string;
  specialization: string;
  license_number: string;
  hospital?: string;
  phone?: string;
  email?: string;
}

export type DoctorUpdate = Partial<DoctorInsert>;
