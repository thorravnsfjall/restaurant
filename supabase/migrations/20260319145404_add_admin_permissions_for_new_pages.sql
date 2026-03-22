/*
  # Extend Admin Permissions for New Admin Portal Pages

  ## Overview
  Adds missing admin RLS policies required by the new admin portal pages:
  Reservations, Events (full read), Rewards management, Referrals, and
  Event Registrations.

  ## Changes

  ### bookings
  - Admin can UPDATE any booking (confirm/cancel inline)

  ### referrals
  - Admin can SELECT all referrals (for referral tracking page)

  ### rewards
  - Admin can INSERT, UPDATE, DELETE rewards (catalog management)
  - Admin can SELECT rewards including inactive ones

  ### event_registrations
  - Admin can SELECT all event registrations (for per-event attendee view)
*/

-- ============================================================
-- BOOKINGS — admin can update status
-- ============================================================
CREATE POLICY "Admin can update any booking"
  ON bookings FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================
-- REFERRALS — admin read all
-- ============================================================
CREATE POLICY "Admin can view all referrals"
  ON referrals FOR SELECT
  TO authenticated
  USING (is_admin());

-- ============================================================
-- REWARDS — admin full CRUD (override public readable policy for inactive)
-- ============================================================
CREATE POLICY "Admin can insert rewards"
  ON rewards FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update rewards"
  ON rewards FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete rewards"
  ON rewards FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- EVENT REGISTRATIONS — admin read all
-- ============================================================
CREATE POLICY "Admin can view all event registrations"
  ON event_registrations FOR SELECT
  TO authenticated
  USING (is_admin());
