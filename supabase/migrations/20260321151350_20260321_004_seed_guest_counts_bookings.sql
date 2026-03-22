/*
  # Seed Guest Counts & Bookings — 90-Day History

  ## Overview
  Generates:
  - 90 days × 2 locations × operating hours = ~1,200 guest count records
  - 150 additional fictional bookings spread across past 90 days

  ## Guest Count Logic
  - Operating hours: 12:00–23:00 (hours 12–23)
  - Peak hours: 19–21 (dinner rush)
  - Weekend multiplier applied
  - Realistic ramp up/down across the day

  ## Booking Logic
  - Mix of party sizes 2–8
  - Various occasions
  - Statuses: confirmed 75%, seated 15%, cancelled 10%
*/

DO $$
DECLARE
  v_day date;
  v_day_offset int;
  v_dow int;
  v_hour int;
  v_count int;
  v_base int;
  v_location_id uuid;
  v_location_ids uuid[];
  v_loc_count int;
  v_loc_idx int;
  v_booking_date date;
  v_party_size int;
  v_occasion text;
  v_status text;
  v_hour_factor float;
  v_dow_factor float;
BEGIN

  -- -------------------------------------------------------
  -- GUEST COUNTS
  -- -------------------------------------------------------
  SELECT ARRAY_AGG(id) INTO v_location_ids FROM locations;
  v_loc_count := COALESCE(ARRAY_LENGTH(v_location_ids, 1), 0);

  IF v_loc_count = 0 THEN
    RAISE NOTICE 'No locations found, skipping guest count seed';
  ELSE
    FOR v_day_offset IN REVERSE 90..0 LOOP
      v_day := CURRENT_DATE - v_day_offset;
      v_dow := EXTRACT(DOW FROM v_day);

      -- Day-of-week multiplier
      IF v_dow IN (5, 6) THEN v_dow_factor := 1.5;
      ELSIF v_dow = 0 THEN v_dow_factor := 1.2;
      ELSIF v_dow IN (1, 2) THEN v_dow_factor := 0.6;
      ELSE v_dow_factor := 0.9;
      END IF;

      FOR v_loc_idx IN 1..v_loc_count LOOP
        v_location_id := v_location_ids[v_loc_idx];

        FOR v_hour IN 12..23 LOOP
          -- Hour-based bell curve: peak at 19-21
          IF v_hour BETWEEN 19 AND 21 THEN
            v_base := 35 + floor(random() * 25)::int;
          ELSIF v_hour BETWEEN 17 AND 22 THEN
            v_base := 18 + floor(random() * 18)::int;
          ELSIF v_hour BETWEEN 12 AND 14 THEN
            v_base := 12 + floor(random() * 12)::int;
          ELSIF v_hour = 23 THEN
            v_base := 5 + floor(random() * 8)::int;
          ELSE
            v_base := 4 + floor(random() * 8)::int;
          END IF;

          v_count := GREATEST(0, ROUND(v_base * v_dow_factor * (0.85 + random() * 0.3))::int);

          INSERT INTO guest_counts (location_id, counted_date, hour, count, notes, updated_at)
          VALUES (v_location_id, v_day, v_hour, v_count, '', now())
          ON CONFLICT (location_id, counted_date, hour) DO NOTHING;

        END LOOP;
      END LOOP;
    END LOOP;
  END IF;

  -- -------------------------------------------------------
  -- ADDITIONAL BOOKINGS
  -- -------------------------------------------------------
  FOR v_day_offset IN REVERSE 90..7 LOOP
    v_booking_date := CURRENT_DATE - v_day_offset;
    v_dow := EXTRACT(DOW FROM v_booking_date);

    -- Number of bookings per day
    DECLARE
      v_bookings_per_day int;
      v_b int;
      v_time_slot text;
      v_loc_id uuid;
      v_first_names text[] := ARRAY['James','Emily','Robert','Sophia','Daniel','Olivia','Liam','Ava','Noah','Isabella','Mason','Mia','Ethan','Charlotte','Alexander','Amelia','Benjamin','Harper','Henry','Sofia','Lucas','Grace','Jack','Chloe','Logan','Lily','Aiden','Zoe','Carter','Nora']::text[];
      v_last_names text[] := ARRAY['Martinez','Chen','Silva','Patel','Kim','Torres','Johnson','Williams','Brown','Davis','Garcia','Rodriguez','Wilson','Anderson','Taylor','Thomas','Jackson','White','Lopez','Lee','Walker','Hall','Allen','Young','Hernandez','King','Wright','Scott','Green','Adams']::text[];
    BEGIN
      IF v_dow IN (5,6) THEN v_bookings_per_day := 4 + floor(random() * 4)::int;
      ELSIF v_dow = 0 THEN v_bookings_per_day := 3 + floor(random() * 3)::int;
      ELSIF v_dow IN (1,2) THEN v_bookings_per_day := 1 + floor(random() * 2)::int;
      ELSE v_bookings_per_day := 2 + floor(random() * 3)::int;
      END IF;

      FOR v_b IN 1..v_bookings_per_day LOOP
        -- Pick location
        v_loc_id := v_location_ids[1 + floor(random() * v_loc_count)::int];

        -- Time slot
        v_time_slot := CASE floor(random() * 6)::int
          WHEN 0 THEN '12:00 PM' WHEN 1 THEN '1:00 PM'
          WHEN 2 THEN '6:30 PM' WHEN 3 THEN '7:00 PM'
          WHEN 4 THEN '7:30 PM' ELSE '8:00 PM'
        END;

        -- Party size
        v_party_size := 2 + floor(random() * 7)::int;

        -- Occasion
        v_occasion := CASE floor(random() * 6)::int
          WHEN 0 THEN 'casual' WHEN 1 THEN 'anniversary'
          WHEN 2 THEN 'birthday' WHEN 3 THEN 'business'
          WHEN 4 THEN 'date' ELSE 'casual'
        END;

        -- Status
        IF random() < 0.10 THEN v_status := 'cancelled';
        ELSIF random() < 0.18 THEN v_status := 'seated';
        ELSE v_status := 'confirmed';
        END IF;

        INSERT INTO bookings (
          location_id, booking_date, booking_time,
          party_size, occasion, status,
          guest_name, guest_phone, special_requests, created_at
        ) VALUES (
          v_loc_id,
          v_booking_date,
          v_time_slot,
          v_party_size,
          v_occasion,
          v_status,
          v_first_names[1 + floor(random() * 30)::int] || ' ' || v_last_names[1 + floor(random() * 30)::int],
          '+1 (555) ' || (100 + floor(random() * 900)::int)::text || '-' || (1000 + floor(random() * 9000)::int)::text,
          CASE WHEN random() < 0.25 THEN
            CASE floor(random() * 5)::int
              WHEN 0 THEN 'Window table preferred'
              WHEN 1 THEN 'Celebrating anniversary, surprise dessert please'
              WHEN 2 THEN 'Nut allergy — please inform kitchen'
              WHEN 3 THEN 'Quiet corner table if possible'
              ELSE 'Vegetarian in party'
            END
          ELSE '' END,
          (v_booking_date - (1 + floor(random() * 14)::int))::timestamptz
        );
      END LOOP;
    END;
  END LOOP;

  RAISE NOTICE 'Guest count and bookings seed complete';
END $$;
