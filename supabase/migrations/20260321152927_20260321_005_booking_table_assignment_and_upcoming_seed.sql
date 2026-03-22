/*
  # Booking Table Assignment & Upcoming Seed

  1. Schema Change
    - Add `table_number` (text, default '') to `bookings` table

  2. Backfill
    - Existing bookings receive a table_number based on party_size matching available tables

  3. New Seed Data
    - 300+ upcoming bookings for today + next 14 days
    - Realistic time slots: lunch (12:00–14:00) and dinner (18:00–21:30)
    - DOW-weighted volume: Fri/Sat busiest, Mon/Tue quietest
    - Tables assigned from: B1, B2, T4 (2-top); T1, T2, T5, P1 (4-top); T3, P2 (6-top); T6 (8-top); VIP-1 (12-top)
    - Both locations receive bookings in alternation
    - Status: 'confirmed' or 'pending', today's past lunch = 'seated'

  4. Important Notes
    - Uses fixed location UUIDs from the existing seed data
    - table_number backfill uses random() so distribution is approximate
    - No unique constraint enforced — multiple bookings can share a table in different time windows
*/

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS table_number text DEFAULT '';

DO $$
DECLARE
  v_downtown  uuid := '559ccdd5-3848-4bce-bef6-783d16b64eb0';
  v_waterfront uuid := 'a4082c79-97e9-4c88-a57e-f1832b93408e';

  first_names  text[] := ARRAY['James','Emily','Oliver','Sophie','William','Charlotte','Harry','Amelia','George','Isabella','Thomas','Ella','Jack','Grace','Liam','Hannah','Noah','Mia','Benjamin','Lucy','Henry','Ava','Daniel','Chloe','Samuel','Freya','Alexander','Lily','Edward','Poppy','Joshua','Daisy','Ethan','Ruby','Michael','Scarlett','Robert','Violet','Sebastian','Evie','Christopher','Alice','Matthew','Florence','David','Harriet','Joseph','Beatrice','Andrew','Clara','Patrick','Nadia','Marcus','Priya','Leon','Ingrid','Ravi','Zara'];
  last_names   text[] := ARRAY['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Wilson','Taylor','Anderson','Thomas','Jackson','White','Harris','Martin','Thompson','Lewis','Walker','Hall','Allen','Young','King','Wright','Lopez','Hill','Scott','Green','Adams','Baker','Gonzalez','Nelson','Carter','Mitchell','Perez','Roberts','Turner','Phillips','Campbell','Parker','Evans','Edwards','Collins','Stewart','Morris','Murphy','Rivera','Cook','Morgan','Cooper','Nguyen','Patel','Kim','Okafor'];
  occasions    text[] := ARRAY['casual','birthday','anniversary','business','date_night','family','celebration'];
  time_slots   text[] := ARRAY['12:00','12:30','13:00','13:30','14:00','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30'];

  v_day        date;
  v_slot       text;
  v_loc        uuid;
  v_table      text;
  v_party      int;
  v_i          int;
  v_j          int;
  v_k          int;
  v_per_slot   int;
  v_status     text;
  v_special    text;
  v_add_ons    text[];
  v_fname      text;
  v_lname      text;
  v_dow        int;

BEGIN
  -- Backfill existing bookings that have no table assigned
  UPDATE bookings
  SET table_number = CASE
    WHEN party_size <= 2 THEN
      CASE (floor(random()*3))::int WHEN 0 THEN 'B1' WHEN 1 THEN 'B2' ELSE 'T4' END
    WHEN party_size <= 4 THEN
      CASE (floor(random()*4))::int WHEN 0 THEN 'T1' WHEN 1 THEN 'T2' WHEN 2 THEN 'T5' ELSE 'P1' END
    WHEN party_size <= 6 THEN
      CASE (floor(random()*2))::int WHEN 0 THEN 'T3' ELSE 'P2' END
    WHEN party_size <= 8 THEN 'T6'
    ELSE 'VIP-1'
  END
  WHERE (table_number = '' OR table_number IS NULL);

  -- Seed today + next 14 days
  FOR v_i IN 0..14 LOOP
    v_day := CURRENT_DATE + v_i;
    v_dow := EXTRACT(DOW FROM v_day)::int;  -- 0=Sun, 1=Mon … 6=Sat

    FOR v_j IN 1..array_length(time_slots, 1) LOOP
      v_slot := time_slots[v_j];

      -- Bookings per slot based on DOW and meal period
      v_per_slot := CASE
        WHEN v_dow IN (5, 6) THEN   -- Fri / Sat
          CASE WHEN v_slot >= '18:00' THEN 4 + (floor(random()*3))::int
               ELSE                       2 + (floor(random()*2))::int END
        WHEN v_dow = 0 THEN         -- Sun
          CASE WHEN v_slot <= '14:00' THEN 3 + (floor(random()*2))::int
               WHEN v_slot >= '18:00' THEN 3 + (floor(random()*2))::int
               ELSE 1 END
        WHEN v_dow IN (1, 2) THEN   -- Mon / Tue
          CASE WHEN v_slot >= '18:30' AND v_slot <= '20:30' THEN 1 + (floor(random()*2))::int
               ELSE (floor(random()*2))::int END
        ELSE                        -- Wed / Thu
          CASE WHEN v_slot >= '18:00' THEN 2 + (floor(random()*2))::int
               ELSE 1 + (floor(random()*1))::int END
      END;

      FOR v_k IN 1..v_per_slot LOOP
        v_loc := CASE WHEN ((v_i + v_j + v_k) % 2 = 0) THEN v_downtown ELSE v_waterfront END;

        v_party := CASE (floor(random()*9))::int
          WHEN 0 THEN 1  WHEN 1 THEN 2  WHEN 2 THEN 2  WHEN 3 THEN 3
          WHEN 4 THEN 4  WHEN 5 THEN 4  WHEN 6 THEN 5  WHEN 7 THEN 6
          ELSE 8
        END;

        v_table := CASE
          WHEN v_party <= 2 THEN
            CASE (floor(random()*3))::int WHEN 0 THEN 'B1' WHEN 1 THEN 'B2' ELSE 'T4' END
          WHEN v_party <= 4 THEN
            CASE (floor(random()*4))::int WHEN 0 THEN 'T1' WHEN 1 THEN 'T2' WHEN 2 THEN 'T5' ELSE 'P1' END
          WHEN v_party <= 6 THEN
            CASE (floor(random()*2))::int WHEN 0 THEN 'T3' ELSE 'P2' END
          WHEN v_party <= 8 THEN 'T6'
          ELSE 'VIP-1'
        END;

        v_status := CASE
          WHEN v_i = 0 AND v_slot <= '13:30' THEN
            CASE (floor(random()*3))::int WHEN 0 THEN 'seated' ELSE 'confirmed' END
          WHEN v_i = 0 THEN 'confirmed'
          ELSE
            CASE (floor(random()*6))::int WHEN 0 THEN 'pending' ELSE 'confirmed' END
        END;

        v_special := CASE (floor(random()*6))::int
          WHEN 0 THEN 'Window seat preferred'
          WHEN 1 THEN 'Celebrating a special occasion'
          WHEN 2 THEN 'Allergy: nuts — please notify kitchen'
          WHEN 3 THEN 'High chair required'
          ELSE ''
        END;

        v_add_ons := CASE (floor(random()*7))::int
          WHEN 0 THEN ARRAY['champagne']
          WHEN 1 THEN ARRAY['flowers']
          WHEN 2 THEN ARRAY['birthday_cake']
          WHEN 3 THEN ARRAY['champagne','flowers']
          ELSE ARRAY[]::text[]
        END;

        v_fname := first_names[1 + (floor(random() * array_length(first_names,1)))::int];
        v_lname := last_names[1  + (floor(random() * array_length(last_names,1)))::int];

        INSERT INTO bookings (
          member_id, location_id, booking_date, booking_time,
          party_size, occasion, special_requests, status, add_ons,
          guest_name, guest_phone, table_number
        ) VALUES (
          NULL,
          v_loc,
          v_day,
          v_slot,
          v_party,
          occasions[1 + (floor(random() * array_length(occasions,1)))::int],
          v_special,
          v_status,
          v_add_ons,
          v_fname || ' ' || v_lname,
          '+44 7' || lpad(( floor(random()*900000000)+100000000 )::bigint::text, 9, '0'),
          v_table
        );
      END LOOP;
    END LOOP;
  END LOOP;
END $$;
