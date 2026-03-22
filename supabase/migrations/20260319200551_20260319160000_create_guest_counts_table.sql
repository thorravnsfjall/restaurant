/*
  # Guest Counts Table — Staff Floor Tracker

  ## Overview
  Creates a guest_counts table for staff to manually log the number of guests
  present on the floor each hour. This enables a separate staffing-focused
  heatmap that is independent of the order-based peak hours panel.

  ## New Tables

  ### guest_counts
  - `id` — UUID primary key
  - `location_id` — FK to locations (which venue)
  - `counted_date` — the calendar date the count applies to
  - `hour` — hour of day (0–23) the count was logged for
  - `count` — number of guests present during that hour
  - `notes` — optional staff notes for the slot
  - `created_by` — FK to auth.users (who logged it)
  - `updated_at` — timestamp of last edit

  ## Constraints
  - UNIQUE on (location_id, counted_date, hour) — one count per venue per hour

  ## Security
  - RLS enabled
  - Admin and authenticated staff can fully manage records (insert, update, delete, select)
  - Follows the same is_admin() pattern as other tables
*/

CREATE TABLE IF NOT EXISTS guest_counts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id uuid REFERENCES locations(id) ON DELETE SET NULL,
  counted_date date NOT NULL DEFAULT CURRENT_DATE,
  hour smallint NOT NULL CHECK (hour >= 0 AND hour <= 23),
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  notes text NOT NULL DEFAULT '',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(location_id, counted_date, hour)
);

ALTER TABLE guest_counts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated staff can view guest counts"
  ON guest_counts FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated staff can insert guest counts"
  ON guest_counts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated staff can update guest counts"
  ON guest_counts FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated staff can delete guest counts"
  ON guest_counts FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);
