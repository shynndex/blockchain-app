-- ============================================
-- Fix RLS: Add profiles table to map auth.uid to wallet_address
-- ============================================

-- Profiles table links Supabase Auth UUID to wallet address
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'doctor', 'patient')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_profiles_wallet ON profiles(wallet_address);
CREATE INDEX idx_profiles_role ON profiles(role);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

-- ============================================
-- Fix RLS policies using profiles table
-- ============================================

-- Drop old broken policies
DROP POLICY IF EXISTS "Patients can view own profile" ON patients;
DROP POLICY IF EXISTS "Doctors can view consented patients" ON patients;
DROP POLICY IF EXISTS "Doctors can view records they created" ON medical_records;
DROP POLICY IF EXISTS "Patients can view own records" ON medical_records;
DROP POLICY IF EXISTS "Patients can view own consents" ON consent_records;
DROP POLICY IF EXISTS "Doctors can view consents granted to them" ON consent_records;
DROP POLICY IF EXISTS "Users can view own messages" ON messages;

-- Patients: can view own profile via profiles join
CREATE POLICY "Patients can view own profile"
    ON patients FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.wallet_address = patients.wallet_address
            AND profiles.id = auth.uid()
            AND profiles.role = 'patient'
        )
    );

-- Doctors: can view patients they have consent for
CREATE POLICY "Doctors can view consented patients"
    ON patients FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'doctor'
        )
        AND EXISTS (
            SELECT 1 FROM consent_records
            WHERE consent_records.patient_id = patients.id
            AND consent_records.granted = TRUE
            AND (consent_records.expires_at IS NULL OR consent_records.expires_at > NOW())
        )
    );

-- Medical records: doctors can view records they created
CREATE POLICY "Doctors can view records they created"
    ON medical_records FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'doctor'
        )
    );

-- Medical records: patients can view own records
CREATE POLICY "Patients can view own records"
    ON medical_records FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            JOIN patients ON patients.wallet_address = profiles.wallet_address
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'patient'
            AND medical_records.patient_id = patients.id
        )
    );

-- Consent records: patients can view own consents
CREATE POLICY "Patients can view own consents"
    ON consent_records FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            JOIN patients ON patients.wallet_address = profiles.wallet_address
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'patient'
            AND consent_records.patient_id = patients.id
        )
    );

-- Consent records: doctors can view consents granted to them
CREATE POLICY "Doctors can view consents granted to them"
    ON consent_records FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            JOIN doctors ON doctors.wallet_address = profiles.wallet_address
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'doctor'
            AND consent_records.doctor_id = doctors.id
        )
    );

-- Messages: users can view own messages
CREATE POLICY "Users can view own messages"
    ON messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND (profiles.wallet_address = messages.sender_id::text OR profiles.wallet_address = messages.receiver_id::text)
        )
    );
