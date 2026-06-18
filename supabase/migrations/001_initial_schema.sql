-- ============================================
-- EMR Blockchain System - Database Schema
-- Supabase PostgreSQL Migration
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. Patients Table
-- ============================================
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('Nam', 'Nữ', 'Khác')),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    blood_type VARCHAR(5),
    allergies TEXT[] DEFAULT '{}',
    emergency_contact JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for wallet lookup
CREATE INDEX idx_patients_wallet ON patients(wallet_address);

-- ============================================
-- 2. Doctors Table
-- ============================================
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    specialization VARCHAR(255) NOT NULL,
    license_number VARCHAR(50) UNIQUE NOT NULL,
    hospital VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for wallet lookup
CREATE INDEX idx_doctors_wallet ON doctors(wallet_address);

-- ============================================
-- 3. Medical Records Table
-- ============================================
CREATE TABLE medical_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    record_type VARCHAR(50) NOT NULL CHECK (record_type IN ('visit', 'lab_result', 'prescription', 'imaging', 'vaccination', 'inpatient')),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    diagnosis TEXT,
    treatment TEXT,
    medications JSONB DEFAULT '[]',
    lab_results JSONB DEFAULT '[]',
    vital_signs JSONB DEFAULT '{}',
    attachments JSONB DEFAULT '[]',
    blockchain_tx_hash VARCHAR(66),
    blockchain_record_hash VARCHAR(66),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for medical records
CREATE INDEX idx_records_patient ON medical_records(patient_id);
CREATE INDEX idx_records_doctor ON medical_records(doctor_id);
CREATE INDEX idx_records_type ON medical_records(record_type);

-- ============================================
-- 4. Appointments Table
-- ============================================
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    reason TEXT,
    notes TEXT,
    blockchain_tx_hash VARCHAR(66),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for appointments
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);

-- ============================================
-- 5. Consent Records Table
-- ============================================
CREATE TABLE consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    consent_type VARCHAR(50) NOT NULL CHECK (consent_type IN ('view_records', 'edit_records', 'share_records')),
    granted BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    blockchain_tx_hash VARCHAR(66),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for consent
CREATE INDEX idx_consent_patient ON consent_records(patient_id);
CREATE INDEX idx_consent_doctor ON consent_records(doctor_id);
CREATE UNIQUE INDEX idx_consent_unique ON consent_records(patient_id, doctor_id, consent_type);

-- ============================================
-- 6. Audit Logs Table
-- ============================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address VARCHAR(42) NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('create_record', 'update_record', 'grant_consent', 'revoke_consent', 'view_record', 'login')),
    record_id UUID,
    blockchain_tx_hash VARCHAR(66),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for audit logs
CREATE INDEX idx_audit_wallet ON audit_logs(wallet_address);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ============================================
-- 7. Messages Table (for real-time messaging)
-- ============================================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL,
    receiver_id UUID NOT NULL,
    content TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for messages
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);

-- ============================================
-- 8. Auto-update timestamps trigger
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_patients_updated_at
    BEFORE UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_records_updated_at
    BEFORE UPDATE ON medical_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
    BEFORE UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consent_records_updated_at
    BEFORE UPDATE ON consent_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 9. Row Level Security (RLS) Policies
-- ============================================

-- Enable RLS on all tables
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Patients can read their own data
CREATE POLICY "Patients can view own profile"
    ON patients FOR SELECT
    USING (auth.uid()::text = wallet_address);

-- Doctors can view patients they have consent for
CREATE POLICY "Doctors can view consented patients"
    ON patients FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM consent_records
            WHERE consent_records.patient_id = patients.id
            AND consent_records.doctor_id IN (
                SELECT id FROM doctors WHERE wallet_address = auth.uid()::text
            )
            AND consent_records.granted = TRUE
            AND (consent_records.expires_at IS NULL OR consent_records.expires_at > NOW())
        )
    );

-- Medical records policies
CREATE POLICY "Doctors can view records they created"
    ON medical_records FOR SELECT
    USING (
        doctor_id IN (
            SELECT id FROM doctors WHERE wallet_address = auth.uid()::text
        )
    );

CREATE POLICY "Patients can view own records"
    ON medical_records FOR SELECT
    USING (
        patient_id IN (
            SELECT id FROM patients WHERE wallet_address = auth.uid()::text
        )
    );

-- Consent records policies
CREATE POLICY "Patients can view own consents"
    ON consent_records FOR SELECT
    USING (
        patient_id IN (
            SELECT id FROM patients WHERE wallet_address = auth.uid()::text
        )
    );

CREATE POLICY "Doctors can view consents granted to them"
    ON consent_records FOR SELECT
    USING (
        doctor_id IN (
            SELECT id FROM doctors WHERE wallet_address = auth.uid()::text
        )
    );

-- Messages policies
CREATE POLICY "Users can view own messages"
    ON messages FOR SELECT
    USING (
        sender_id IN (
            SELECT id FROM patients WHERE wallet_address = auth.uid()::text
            UNION
            SELECT id FROM doctors WHERE wallet_address = auth.uid()::text
        )
        OR
        receiver_id IN (
            SELECT id FROM patients WHERE wallet_address = auth.uid()::text
            UNION
            SELECT id FROM doctors WHERE wallet_address = auth.uid()::text
        )
    );
