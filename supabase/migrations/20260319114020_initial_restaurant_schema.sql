/*
  # Initial Restaurant Schema

  ## Overview
  Creates the full database schema for a luxury Mexican restaurant website
  and VIP membership portal.

  ## New Tables

  ### 1. locations
  Stores the two restaurant locations with address, hours, and description.

  ### 2. membership_tiers
  Defines the four membership tiers: House Circle, Silver Circle, Gold Circle, Black Card.
  Each tier has a minimum points threshold, color, and list of benefits.

  ### 3. members
  Stores member profiles linked to auth.users. Tracks points, tier, referral code, birthday.

  ### 4. points_ledger
  Immutable ledger of all point transactions (earn/spend) for each member.

  ### 5. rewards
  Catalog of redeemable rewards with points cost and tier requirements.

  ### 6. reward_redemptions
  Tracks which members have redeemed which rewards.

  ### 7. offers
  Time-limited personalized offers available to members.

  ### 8. offer_claims
  Tracks which members have claimed which offers.

  ### 9. bookings
  Table reservations linked to members, locations, with occasion and add-ons.

  ### 10. events
  Upcoming dining events, tastings, and member-only experiences.

  ### 11. event_registrations
  Tracks member registrations for events.

  ### 12. referrals
  Tracks referral relationships between members.

  ## Security
  - RLS enabled on all tables
  - Members can only read/write their own data
  - Locations, tiers, rewards, offers, events are publicly readable
*/

-- ============================================================
-- LOCATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  neighborhood text NOT NULL,
  address text NOT NULL,
  phone text,
  hours jsonb DEFAULT '{}',
  description text,
  image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Locations are publicly readable"
  ON locations FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- MEMBERSHIP TIERS
-- ============================================================
CREATE TABLE IF NOT EXISTS membership_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  min_points integer NOT NULL DEFAULT 0,
  color text NOT NULL DEFAULT '#C46A1A',
  benefits text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE membership_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tiers are publicly readable"
  ON membership_tiers FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- MEMBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text DEFAULT '',
  tier text NOT NULL DEFAULT 'House Circle',
  points integer NOT NULL DEFAULT 0,
  total_points integer NOT NULL DEFAULT 0,
  referral_code text UNIQUE,
  birthday date,
  preferred_location_id uuid REFERENCES locations(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own profile"
  ON members FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Members can insert own profile"
  ON members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Members can update own profile"
  ON members FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- POINTS LEDGER
-- ============================================================
CREATE TABLE IF NOT EXISTS points_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES members(id) ON DELETE CASCADE NOT NULL,
  points_change integer NOT NULL,
  reason text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE points_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own points ledger"
  ON points_ledger FOR SELECT
  TO authenticated
  USING (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert own points ledger"
  ON points_ledger FOR INSERT
  TO authenticated
  WITH CHECK (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- REWARDS
-- ============================================================
CREATE TABLE IF NOT EXISTS rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  points_cost integer NOT NULL DEFAULT 0,
  category text DEFAULT 'food',
  tier_required text DEFAULT 'House Circle',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Rewards are publicly readable"
  ON rewards FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- REWARD REDEMPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS reward_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES members(id) ON DELETE CASCADE NOT NULL,
  reward_id uuid REFERENCES rewards(id) NOT NULL,
  redeemed_at timestamptz DEFAULT now(),
  status text DEFAULT 'pending'
);

ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own redemptions"
  ON reward_redemptions FOR SELECT
  TO authenticated
  USING (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert own redemptions"
  ON reward_redemptions FOR INSERT
  TO authenticated
  WITH CHECK (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- OFFERS
-- ============================================================
CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  discount_type text DEFAULT 'experience',
  valid_until timestamptz,
  tier_required text DEFAULT 'House Circle',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Offers are readable by authenticated members"
  ON offers FOR SELECT
  TO authenticated
  USING (active = true);

-- ============================================================
-- OFFER CLAIMS
-- ============================================================
CREATE TABLE IF NOT EXISTS offer_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES members(id) ON DELETE CASCADE NOT NULL,
  offer_id uuid REFERENCES offers(id) NOT NULL,
  claimed_at timestamptz DEFAULT now()
);

ALTER TABLE offer_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own offer claims"
  ON offer_claims FOR SELECT
  TO authenticated
  USING (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert own offer claims"
  ON offer_claims FOR INSERT
  TO authenticated
  WITH CHECK (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- BOOKINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES members(id),
  location_id uuid REFERENCES locations(id),
  booking_date date NOT NULL,
  booking_time text NOT NULL,
  party_size integer NOT NULL DEFAULT 2,
  occasion text DEFAULT 'casual',
  special_requests text DEFAULT '',
  status text DEFAULT 'confirmed',
  add_ons text[] DEFAULT '{}',
  guest_name text NOT NULL,
  guest_phone text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert own bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can insert anonymous bookings"
  ON bookings FOR INSERT
  TO anon
  WITH CHECK (member_id IS NULL);

-- ============================================================
-- EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  event_date timestamptz NOT NULL,
  location_id uuid REFERENCES locations(id),
  ticket_price numeric DEFAULT 0,
  capacity integer DEFAULT 50,
  member_only boolean DEFAULT false,
  image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events are publicly readable"
  ON events FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- EVENT REGISTRATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES members(id) ON DELETE CASCADE NOT NULL,
  event_id uuid REFERENCES events(id) NOT NULL,
  registered_at timestamptz DEFAULT now(),
  status text DEFAULT 'registered',
  UNIQUE(member_id, event_id)
);

ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own event registrations"
  ON event_registrations FOR SELECT
  TO authenticated
  USING (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert own event registrations"
  ON event_registrations FOR INSERT
  TO authenticated
  WITH CHECK (
    member_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- REFERRALS
-- ============================================================
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid REFERENCES members(id) ON DELETE CASCADE NOT NULL,
  referred_email text NOT NULL,
  status text DEFAULT 'pending',
  points_awarded integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own referrals"
  ON referrals FOR SELECT
  TO authenticated
  USING (
    referrer_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Members can insert own referrals"
  ON referrals FOR INSERT
  TO authenticated
  WITH CHECK (
    referrer_id IN (
      SELECT id FROM members WHERE user_id = auth.uid()
    )
  );
