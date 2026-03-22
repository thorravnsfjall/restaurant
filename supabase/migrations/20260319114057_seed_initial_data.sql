/*
  # Seed Initial Data

  Populates the database with:
  - 2 restaurant locations
  - 4 membership tiers (House Circle, Silver Circle, Gold Circle, Black Card)
  - 8 redeemable rewards
  - 6 time-limited member offers
  - 5 upcoming events
*/

-- ============================================================
-- LOCATIONS
-- ============================================================
INSERT INTO locations (name, neighborhood, address, phone, hours, description) VALUES
(
  'Fuego Downtown',
  'Downtown District',
  '142 Ember Street, Downtown',
  '+1 (555) 234-5678',
  '{"Mon-Thu": "12:00 PM – 11:00 PM", "Fri-Sat": "12:00 PM – 1:00 AM", "Sun": "1:00 PM – 10:00 PM"}',
  'Our flagship location in the heart of the city. A seductive cocktail lounge meets refined Mexican kitchen, set against candlelit stone walls and warm amber lighting.'
),
(
  'Fuego Waterfront',
  'Marina Quarter',
  '78 Harbour View, Marina Quarter',
  '+1 (555) 876-5432',
  '{"Mon-Thu": "12:00 PM – 11:00 PM", "Fri-Sat": "12:00 PM – 1:00 AM", "Sun": "1:00 PM – 10:00 PM"}',
  'Elevated waterfront dining with panoramic views. Our rooftop cocktail terrace and intimate private dining rooms make it the premier destination for celebrations and corporate experiences.'
);

-- ============================================================
-- MEMBERSHIP TIERS
-- ============================================================
INSERT INTO membership_tiers (name, min_points, color, benefits) VALUES
(
  'House Circle',
  0,
  '#C46A1A',
  ARRAY[
    'Earn 1 point per $1 spent',
    'Welcome reward on join',
    'Birthday month bonus',
    'Early event access',
    'Member-only offers'
  ]
),
(
  'Silver Circle',
  1000,
  '#9E9E9E',
  ARRAY[
    'Everything in House Circle',
    '1.5x points on all visits',
    'Complimentary welcome drink',
    'Priority reservations',
    'Monthly cocktail feature'
  ]
),
(
  'Gold Circle',
  3000,
  '#B88A3B',
  ARRAY[
    'Everything in Silver Circle',
    '2x points on all visits',
    'Monthly dining credit',
    'Exclusive tasting invites',
    'VIP seating preference',
    'Chef amuse-bouche'
  ]
),
(
  'Black Card',
  7000,
  '#0B0B0D',
  ARRAY[
    'Everything in Gold Circle',
    '3x points on all visits',
    'Private booking privileges',
    'Quarterly chef experience',
    'Surprise off-menu items',
    '15% on select categories',
    'Personal concierge service'
  ]
);

-- ============================================================
-- REWARDS
-- ============================================================
INSERT INTO rewards (name, description, points_cost, category, tier_required) VALUES
(
  'Complimentary Dessert',
  'Any signature dessert from our menu, on the house.',
  300,
  'food',
  'House Circle'
),
(
  'Welcome Cocktail',
  'One signature cocktail of your choice to start your evening.',
  250,
  'cocktail',
  'House Circle'
),
(
  'Tequila Flight',
  'Three premium tequilas curated by our resident bartender.',
  500,
  'cocktail',
  'House Circle'
),
(
  'Chef''s Amuse-Bouche',
  'A surprise seasonal bite crafted personally by our head chef.',
  400,
  'food',
  'Silver Circle'
),
(
  'Mezcal Tasting Set',
  'Four rare mezcals with tasting notes and palate guide.',
  750,
  'cocktail',
  'Silver Circle'
),
(
  'VIP Seating Upgrade',
  'Priority placement at our best tables for your next visit.',
  600,
  'experience',
  'Silver Circle'
),
(
  'Private Dining Experience',
  'Exclusive use of our private dining room for up to 8 guests.',
  2000,
  'experience',
  'Gold Circle'
),
(
  'Chef''s Table Night',
  'A curated 5-course tasting menu with the head chef. Unforgettable.',
  3500,
  'experience',
  'Black Card'
);

-- ============================================================
-- OFFERS
-- ============================================================
INSERT INTO offers (title, description, discount_type, valid_until, tier_required) VALUES
(
  'Double Points Wednesday',
  'Earn 2x points on all food and drinks every Wednesday this month.',
  'multiplier',
  now() + interval '30 days',
  'House Circle'
),
(
  'Cocktail Happy Hour',
  'Members enjoy 30% off signature cocktails from 5–7 PM on weekdays.',
  'discount',
  now() + interval '14 days',
  'House Circle'
),
(
  'Birthday Month Reward',
  'Celebrate in style — complimentary dessert and a surprise drink on your birthday visit.',
  'experience',
  now() + interval '60 days',
  'House Circle'
),
(
  'Bring a Friend Bonus',
  'Earn 200 bonus points when a friend dines with you for the first time.',
  'points',
  now() + interval '21 days',
  'House Circle'
),
(
  'Silver Exclusives: Chef''s Special',
  'Silver Circle and above: unlock access to our off-menu chef''s special this weekend.',
  'experience',
  now() + interval '7 days',
  'Silver Circle'
),
(
  'Gold Table Reserved',
  'Gold and Black Card members: a dedicated premium table held for you every Friday.',
  'experience',
  now() + interval '45 days',
  'Gold Circle'
);

-- ============================================================
-- EVENTS
-- ============================================================
INSERT INTO events (title, description, event_date, ticket_price, capacity, member_only) VALUES
(
  'Mezcal Tasting Night',
  'Join our resident mezcalero for a guided journey through six rare mezcals, paired with signature bites. Limited to 30 guests.',
  now() + interval '7 days',
  75,
  30,
  false
),
(
  'Chef''s Table: Oaxacan Roots',
  'A 6-course tasting menu celebrating the heritage of Oaxacan cuisine. Exclusive to Gold and Black Card members.',
  now() + interval '14 days',
  150,
  12,
  true
),
(
  'Friday Night Live: DJ Fuego',
  'Cocktails, crowd, and curated music. Our resident DJ takes over the lounge from 9 PM.',
  now() + interval '3 days',
  0,
  100,
  false
),
(
  'Tequila Masterclass',
  'Learn the art of tequila with our head bartender — from agave to cocktail craft. Includes four pours and a take-home guide.',
  now() + interval '21 days',
  95,
  20,
  false
),
(
  'Members'' Private Dinner',
  'An exclusive dinner for House Circle members and above. Secret menu, intimate setting, surprise guest chef.',
  now() + interval '30 days',
  0,
  40,
  true
);
