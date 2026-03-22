/*
  # Admin RLS Policies

  ## Overview
  Adds admin-specific Row Level Security policies across all data tables,
  enabling a designated admin user to read and manage all member data, offers,
  bookings, points ledger, and other records.

  Admin identity is determined by the presence of `is_admin: true` in the
  user's JWT app_metadata (set via the Supabase Admin API).

  ## Changes

  ### members
  - Admin can SELECT all member records
  - Admin can UPDATE any member record (e.g., change tier, adjust points)
  - Admin can DELETE any member record

  ### points_ledger
  - Admin can SELECT all ledger entries
  - Admin can INSERT ledger entries for any member (manual point adjustments)

  ### offers
  - Admin can SELECT all offers, including inactive ones
  - Admin can INSERT new offers
  - Admin can UPDATE any offer
  - Admin can DELETE any offer

  ### bookings
  - Admin can SELECT all bookings

  ### offer_claims
  - Admin can SELECT all claims

  ### events
  - Admin can INSERT, UPDATE, DELETE events

  ### reward_redemptions
  - Admin can SELECT all redemptions

  ## Security Notes
  - Admin check uses `(auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'`
  - This value is stored in app_metadata which cannot be modified by the user
  - Existing member-only policies remain intact; admin policies are additive
*/

-- Admin helper function for cleaner policy expressions
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql STABLE
AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
$$;

-- ============================================================
-- MEMBERS — admin read all, update all, delete all
-- ============================================================
CREATE POLICY "Admin can view all members"
  ON members FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can update any member"
  ON members FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete any member"
  ON members FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- POINTS LEDGER — admin read all, insert for any member
-- ============================================================
CREATE POLICY "Admin can view all points ledger entries"
  ON points_ledger FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can insert points ledger entries"
  ON points_ledger FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- ============================================================
-- OFFERS — admin full CRUD, including inactive offers
-- ============================================================
DROP POLICY IF EXISTS "Offers are readable by authenticated members" ON offers;

CREATE POLICY "Members can view active offers"
  ON offers FOR SELECT
  TO authenticated
  USING (active = true AND NOT is_admin());

CREATE POLICY "Admin can view all offers"
  ON offers FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can insert offers"
  ON offers FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update offers"
  ON offers FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete offers"
  ON offers FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- BOOKINGS — admin read all
-- ============================================================
CREATE POLICY "Admin can view all bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (is_admin());

-- ============================================================
-- OFFER CLAIMS — admin read all
-- ============================================================
CREATE POLICY "Admin can view all offer claims"
  ON offer_claims FOR SELECT
  TO authenticated
  USING (is_admin());

-- ============================================================
-- EVENTS — admin full CRUD
-- ============================================================
CREATE POLICY "Admin can insert events"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update events"
  ON events FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete events"
  ON events FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- REWARD REDEMPTIONS — admin read all
-- ============================================================
CREATE POLICY "Admin can view all redemptions"
  ON reward_redemptions FOR SELECT
  TO authenticated
  USING (is_admin());

-- ============================================================
-- SET ADMIN APP_METADATA + REMOVE FROM MEMBERS TABLE
-- ============================================================
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"is_admin": true}'::jsonb
WHERE email = 'admin@fuego.com';

DELETE FROM members WHERE email = 'admin@fuego.com';
