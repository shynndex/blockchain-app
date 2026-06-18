-- ============================================
-- Fix Messages RLS Policy
-- ============================================

-- Drop old broken policy
DROP POLICY IF EXISTS "Users can view own messages" ON messages;

-- Messages: users can view own messages via profiles join
CREATE POLICY "Users can view own messages"
    ON messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND (
                profiles.wallet_address = (SELECT wallet_address FROM patients WHERE id = messages.sender_id)
                OR profiles.wallet_address = (SELECT wallet_address FROM doctors WHERE id = messages.sender_id)
                OR profiles.wallet_address = (SELECT wallet_address FROM patients WHERE id = messages.receiver_id)
                OR profiles.wallet_address = (SELECT wallet_address FROM doctors WHERE id = messages.receiver_id)
            )
        )
    );
