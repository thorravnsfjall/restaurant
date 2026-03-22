/*
  # Seed Orders & Order Items — 90-Day History

  ## Overview
  Generates realistic fictional order data across the past 90 days.
  Uses PL/pgSQL to create weighted, time-realistic patterns.

  ## Data Generated
  - ~600–700 orders total across 90 days
  - Each order has 1–6 order_items linked from menu_items / drink_items
  - Day-of-week weighting: Fri/Sat heaviest (30-45 orders), Sun medium (18-26), weekdays light (10-20)
  - Time-of-day weighting: dinner (6–10pm) = 60%, lunch (12–3pm) = 25%, late night = 15%
  - Service type split: dine_in 55%, bar 20%, takeaway 15%, delivery 10%
  - Order statuses: completed 85%, voided 5%, open/in_progress 10% (recent days only)

  ## Notes
  - All amounts are in USD with realistic pricing
  - orders.items text[] is populated from item names for legacy compatibility
  - total_amount is computed from order_items sum
  - member_id randomly assigned to ~40% of orders
*/

DO $$
DECLARE
  v_day date;
  v_day_offset int;
  v_dow int;
  v_orders_per_day int;
  v_i int;
  v_order_id uuid;
  v_service_type text;
  v_hour int;
  v_minute int;
  v_order_ts timestamptz;
  v_status text;
  v_items_count int;
  v_item_type text;
  v_item_id uuid;
  v_item_name text;
  v_item_price numeric;
  v_item_cat text;
  v_qty int;
  v_total numeric;
  v_items_arr text[];
  v_location_id uuid;
  v_table_num text;
  v_member_id uuid;
  v_covers int;
  v_discount_pct int;
  v_discount_reason text;
  v_order_type text;
  v_rand float;

  -- Arrays of IDs fetched once
  v_menu_ids uuid[];
  v_menu_names text[];
  v_menu_prices numeric[];
  v_menu_cats text[];
  v_drink_ids uuid[];
  v_drink_names text[];
  v_drink_prices numeric[];
  v_drink_cats text[];
  v_location_ids uuid[];
  v_table_nums text[];
  v_member_ids uuid[];

  v_menu_count int;
  v_drink_count int;
  v_loc_count int;
  v_tbl_count int;
  v_mem_count int;
  v_idx int;
  v_j int;
BEGIN
  -- Load locations
  SELECT ARRAY_AGG(id) INTO v_location_ids FROM locations;
  v_loc_count := COALESCE(ARRAY_LENGTH(v_location_ids, 1), 0);

  -- Load tables
  SELECT ARRAY_AGG(table_number) INTO v_table_nums FROM restaurant_tables;
  v_tbl_count := COALESCE(ARRAY_LENGTH(v_table_nums, 1), 0);

  -- Load members (just IDs for assignment)
  SELECT ARRAY_AGG(id) INTO v_member_ids FROM members;
  v_mem_count := COALESCE(ARRAY_LENGTH(v_member_ids, 1), 0);

  -- Load menu items
  SELECT
    ARRAY_AGG(id ORDER BY display_order),
    ARRAY_AGG(name ORDER BY display_order),
    ARRAY_AGG(price ORDER BY display_order),
    ARRAY_AGG(category ORDER BY display_order)
  INTO v_menu_ids, v_menu_names, v_menu_prices, v_menu_cats
  FROM menu_items WHERE is_active = true;
  v_menu_count := COALESCE(ARRAY_LENGTH(v_menu_ids, 1), 0);

  -- Load drink items
  SELECT
    ARRAY_AGG(id ORDER BY display_order),
    ARRAY_AGG(name ORDER BY display_order),
    ARRAY_AGG(price ORDER BY display_order),
    ARRAY_AGG(category ORDER BY display_order)
  INTO v_drink_ids, v_drink_names, v_drink_prices, v_drink_cats
  FROM drink_items WHERE is_active = true;
  v_drink_count := COALESCE(ARRAY_LENGTH(v_drink_ids, 1), 0);

  IF v_menu_count = 0 OR v_drink_count = 0 OR v_loc_count = 0 THEN
    RAISE NOTICE 'Missing prerequisite data — skipping order seed';
    RETURN;
  END IF;

  -- Loop through 90 days back to 1 day ago
  FOR v_day_offset IN REVERSE 90..1 LOOP
    v_day := CURRENT_DATE - v_day_offset;
    v_dow := EXTRACT(DOW FROM v_day); -- 0=Sun, 5=Fri, 6=Sat

    -- Weighted orders per day
    IF v_dow IN (5, 6) THEN
      v_orders_per_day := 32 + floor(random() * 14)::int;  -- 32-45
    ELSIF v_dow = 0 THEN
      v_orders_per_day := 18 + floor(random() * 10)::int;  -- 18-27
    ELSIF v_dow IN (1, 2) THEN
      v_orders_per_day := 8 + floor(random() * 8)::int;    -- 8-15
    ELSE
      v_orders_per_day := 12 + floor(random() * 10)::int;  -- 12-21
    END IF;

    FOR v_i IN 1..v_orders_per_day LOOP

      -- Pick location
      v_idx := 1 + floor(random() * v_loc_count)::int;
      IF v_idx > v_loc_count THEN v_idx := v_loc_count; END IF;
      v_location_id := v_location_ids[v_idx];

      -- Pick service type (weighted)
      v_rand := random();
      IF v_rand < 0.55 THEN
        v_service_type := 'dine_in';
      ELSIF v_rand < 0.75 THEN
        v_service_type := 'bar';
      ELSIF v_rand < 0.88 THEN
        v_service_type := 'takeaway';
      ELSE
        v_service_type := 'delivery';
      END IF;

      -- Pick hour weighted toward dinner
      v_rand := random();
      IF v_rand < 0.25 THEN
        v_hour := 12 + floor(random() * 3)::int;   -- lunch 12-14
      ELSIF v_rand < 0.85 THEN
        v_hour := 18 + floor(random() * 4)::int;   -- dinner 18-21
      ELSE
        v_hour := 22 + floor(random() * 2)::int;   -- late 22-23
      END IF;
      v_minute := floor(random() * 60)::int;
      v_order_ts := (v_day::text || ' ' || v_hour::text || ':' || LPAD(v_minute::text, 2, '0') || ':00')::timestamptz;

      -- Table number
      IF v_service_type = 'dine_in' AND v_tbl_count > 0 THEN
        v_idx := 1 + floor(random() * v_tbl_count)::int;
        IF v_idx > v_tbl_count THEN v_idx := v_tbl_count; END IF;
        v_table_num := v_table_nums[v_idx];
      ELSIF v_service_type = 'bar' THEN
        v_table_num := 'Bar-' || (1 + floor(random() * 8)::int)::text;
      ELSE
        v_table_num := '';
      END IF;

      -- Covers
      IF v_service_type = 'dine_in' THEN
        v_covers := 1 + floor(random() * 6)::int;
      ELSE
        v_covers := 1;
      END IF;

      -- Status: recent orders may be open/in_progress
      IF v_day_offset <= 1 THEN
        v_rand := random();
        IF v_rand < 0.3 THEN v_status := 'open';
        ELSIF v_rand < 0.6 THEN v_status := 'in_progress';
        ELSE v_status := 'completed';
        END IF;
      ELSIF random() < 0.05 THEN
        v_status := 'voided';
      ELSE
        v_status := 'completed';
      END IF;

      -- Order type & discount
      v_rand := random();
      IF v_rand < 0.08 THEN
        v_order_type := 'member_discount';
        v_discount_pct := 10 + floor(random() * 11)::int;
        v_discount_reason := CASE floor(random() * 4)::int
          WHEN 0 THEN 'Gold Circle member benefit'
          WHEN 1 THEN 'Black Card 15% discount'
          WHEN 2 THEN 'Birthday month discount'
          ELSE 'Silver member loyalty'
        END;
      ELSIF v_rand < 0.14 THEN
        v_order_type := 'special';
        v_discount_pct := 0;
        v_discount_reason := '';
      ELSE
        v_order_type := 'regular';
        v_discount_pct := 0;
        v_discount_reason := '';
      END IF;

      -- Member assignment (~40%)
      v_member_id := NULL;
      IF v_mem_count > 0 AND random() < 0.40 THEN
        v_idx := 1 + floor(random() * v_mem_count)::int;
        IF v_idx > v_mem_count THEN v_idx := v_mem_count; END IF;
        v_member_id := v_member_ids[v_idx];
      END IF;

      -- Insert order
      v_order_id := gen_random_uuid();
      v_total := 0;
      v_items_arr := ARRAY[]::text[];

      INSERT INTO orders (
        id, location_id, member_id, guest_name, table_number,
        service_type, order_type, status,
        discount_pct, discount_reason,
        total_amount, items, notes, covers, created_at
      ) VALUES (
        v_order_id, v_location_id, v_member_id,
        CASE WHEN v_member_id IS NULL THEN
          CASE floor(random() * 20)::int
            WHEN 0 THEN 'James Martinez' WHEN 1 THEN 'Emily Chen'
            WHEN 2 THEN 'Robert Silva' WHEN 3 THEN 'Sophia Patel'
            WHEN 4 THEN 'Daniel Kim' WHEN 5 THEN 'Olivia Torres'
            WHEN 6 THEN 'Liam Johnson' WHEN 7 THEN 'Ava Williams'
            WHEN 8 THEN 'Noah Brown' WHEN 9 THEN 'Isabella Davis'
            WHEN 10 THEN 'Mason Garcia' WHEN 11 THEN 'Mia Rodriguez'
            WHEN 12 THEN 'Ethan Wilson' WHEN 13 THEN 'Charlotte Martinez'
            WHEN 14 THEN 'Alexander Anderson' WHEN 15 THEN 'Amelia Taylor'
            WHEN 16 THEN 'Benjamin Thomas' WHEN 17 THEN 'Harper Jackson'
            WHEN 18 THEN 'Henry White' ELSE 'Sofia Lopez'
          END
        ELSE '' END,
        v_table_num, v_service_type, v_order_type, v_status,
        v_discount_pct, v_discount_reason,
        0, ARRAY[]::text[], '', v_covers, v_order_ts
      );

      -- Insert 1–5 order items
      v_items_count := 1 + floor(random() * 5)::int;

      FOR v_j IN 1..v_items_count LOOP
        -- Mix food and drink
        v_rand := random();
        IF v_service_type = 'bar' THEN
          -- Bar orders are mostly drinks
          IF v_rand < 0.75 THEN
            v_item_type := 'drink';
          ELSE
            v_item_type := 'food';
          END IF;
        ELSE
          IF v_rand < 0.55 THEN
            v_item_type := 'food';
          ELSE
            v_item_type := 'drink';
          END IF;
        END IF;

        IF v_item_type = 'food' AND v_menu_count > 0 THEN
          v_idx := 1 + floor(random() * v_menu_count)::int;
          IF v_idx > v_menu_count THEN v_idx := v_menu_count; END IF;
          v_item_id := v_menu_ids[v_idx];
          v_item_name := v_menu_names[v_idx];
          v_item_price := v_menu_prices[v_idx];
          v_item_cat := v_menu_cats[v_idx];
        ELSE
          v_idx := 1 + floor(random() * v_drink_count)::int;
          IF v_idx > v_drink_count THEN v_idx := v_drink_count; END IF;
          v_item_id := v_drink_ids[v_idx];
          v_item_name := v_drink_names[v_idx];
          v_item_price := v_drink_prices[v_idx];
          v_item_cat := v_drink_cats[v_idx];
          v_item_type := 'drink';
        END IF;

        v_qty := 1 + floor(random() * 3)::int;

        INSERT INTO order_items (
          order_id, item_name, item_category, item_type,
          quantity, unit_price, total_price, notes
        ) VALUES (
          v_order_id, v_item_name, v_item_cat, v_item_type,
          v_qty, v_item_price, v_item_price * v_qty, ''
        );

        v_total := v_total + (v_item_price * v_qty);
        v_items_arr := v_items_arr || (v_qty::text || 'x ' || v_item_name);
      END LOOP;

      -- Apply discount to total
      IF v_discount_pct > 0 THEN
        v_total := ROUND(v_total * (1 - v_discount_pct::numeric / 100), 2);
      END IF;

      -- Update order total and items array
      UPDATE orders
      SET total_amount = v_total, items = v_items_arr
      WHERE id = v_order_id;

    END LOOP;
  END LOOP;

  RAISE NOTICE 'Order seed complete';
END $$;
