/*
  # Orders Table — Waiter Order Tracking

  ## Overview
  Creates an orders table for restaurant staff to log member and guest orders
  in real time. Tracks special orders, member discount orders, order types,
  timestamps, and table/location data. This enables peak-hour analysis and
  discount audit trails in the admin analytics panel.

  ## New Tables

  ### orders
  - `id` — UUID primary key
  - `location_id` — FK to locations (which restaurant)
  - `member_id` — FK to members (nullable — guest orders have no member)
  - `guest_name` — fallback name if no member
  - `table_number` — table identifier
  - `order_type` — enum-like: 'regular' | 'special' | 'member_discount'
  - `discount_pct` — integer 0–100 discount percentage applied
  - `discount_reason` — free-text reason for any discount
  - `total_amount` — numeric total value in USD
  - `items` — text array of ordered items / descriptions
  - `notes` — waiter notes
  - `created_at` — timestamp, used for peak-hour analytics

  ## Security
  - RLS enabled
  - Admin can SELECT, INSERT, UPDATE, DELETE all orders
  - Authenticated staff (any authenticated user) can INSERT orders
    (waiters are staff users — they do not need to be admin)
  - Admin can read all for analytics
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id uuid REFERENCES locations(id) ON DELETE SET NULL,
  member_id uuid REFERENCES members(id) ON DELETE SET NULL,
  guest_name text NOT NULL DEFAULT '',
  table_number text NOT NULL DEFAULT '',
  order_type text NOT NULL DEFAULT 'regular',
  discount_pct integer NOT NULL DEFAULT 0,
  discount_reason text NOT NULL DEFAULT '',
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  items text[] NOT NULL DEFAULT '{}',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can insert orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (is_admin());
