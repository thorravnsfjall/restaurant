/*
  # Extended Order Management Schema

  ## Overview
  Extends the existing orders table and adds new tables to support
  a full restaurant operating system with POS-style order management,
  table tracking, staff management, and a complete menu catalog.

  ## Changes to Existing Tables
  ### orders
  - Added `service_type` column: dine_in / takeaway / delivery / bar / room_service
  - Added `status` column: open / in_progress / completed / voided
  - Added `completed_at` timestamp for session duration tracking
  - Added `covers` (guest count per order)

  ## New Tables
  ### restaurant_tables
  - Floor plan table registry with section (main_floor, bar, terrace, private)
  - Tracks capacity and current status (available, seated, reserved, cleaning)

  ### staff_members
  - Staff roster with roles: admin, manager, host, waiter, bartender
  - Linked to sections, supports active/inactive toggle

  ### menu_items
  - Database-backed food menu catalog
  - Includes intelligence tags: best_seller, chef_special, high_margin, seasonal
  - Replaces static mock data with live DB-driven menu

  ### drink_items
  - Database-backed drinks and cocktails catalog
  - Same intelligence tag system as menu_items

  ### order_items
  - Detailed line items per order with quantity, unit price, category
  - Enables per-item sales analytics (top sellers, revenue by category)

  ## Security
  - RLS enabled on all new tables
  - All new tables use is_admin() for admin write access
  - menu_items and drink_items are publicly readable
  - order_items is admin-only

  ## Indexes
  - orders.created_at for time-based queries
  - orders.service_type for type filtering
  - order_items.order_id for join performance
*/

-- ============================================================
-- EXTEND ORDERS TABLE
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'service_type'
  ) THEN
    ALTER TABLE orders ADD COLUMN service_type text NOT NULL DEFAULT 'dine_in';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'status'
  ) THEN
    ALTER TABLE orders ADD COLUMN status text NOT NULL DEFAULT 'completed';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'completed_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN completed_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'covers'
  ) THEN
    ALTER TABLE orders ADD COLUMN covers int NOT NULL DEFAULT 1;
  END IF;
END $$;

-- ============================================================
-- RESTAURANT TABLES
-- ============================================================
CREATE TABLE IF NOT EXISTS restaurant_tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number text NOT NULL UNIQUE,
  section text NOT NULL DEFAULT 'main_floor',
  capacity int NOT NULL DEFAULT 4,
  status text NOT NULL DEFAULT 'available',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view tables"
  ON restaurant_tables FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can insert tables"
  ON restaurant_tables FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update tables"
  ON restaurant_tables FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete tables"
  ON restaurant_tables FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- STAFF MEMBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS staff_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT 'waiter',
  section text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE staff_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view staff"
  ON staff_members FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can insert staff"
  ON staff_members FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update staff"
  ON staff_members FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete staff"
  ON staff_members FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- MENU ITEMS (DB-backed catalog)
-- ============================================================
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL,
  category text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  image_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_chef_special boolean NOT NULL DEFAULT false,
  is_high_margin boolean NOT NULL DEFAULT false,
  is_seasonal boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Menu items are publicly readable"
  ON menu_items FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admin can insert menu items"
  ON menu_items FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update menu items"
  ON menu_items FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete menu items"
  ON menu_items FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- DRINK ITEMS (DB-backed catalog)
-- ============================================================
CREATE TABLE IF NOT EXISTS drink_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL,
  category text NOT NULL,
  subcategory text NOT NULL DEFAULT '',
  spirit text NOT NULL DEFAULT '',
  ingredients text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  image_url text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_high_margin boolean NOT NULL DEFAULT false,
  is_seasonal boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE drink_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Drink items are publicly readable"
  ON drink_items FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admin can insert drink items"
  ON drink_items FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update drink items"
  ON drink_items FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete drink items"
  ON drink_items FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  item_category text NOT NULL DEFAULT '',
  item_type text NOT NULL DEFAULT 'food',
  quantity int NOT NULL DEFAULT 1,
  unit_price numeric(10,2) NOT NULL,
  total_price numeric(10,2) NOT NULL,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admin can insert order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admin can update order items"
  ON order_items FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admin can delete order items"
  ON order_items FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at);
CREATE INDEX IF NOT EXISTS orders_service_type_idx ON orders(service_type);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items(order_id);
CREATE INDEX IF NOT EXISTS menu_items_category_idx ON menu_items(category);
CREATE INDEX IF NOT EXISTS drink_items_category_idx ON drink_items(category);
