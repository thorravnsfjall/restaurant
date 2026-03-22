/*
  # Seed Menu Items, Drink Items, Staff Members, and Restaurant Tables

  ## Overview
  Populates the database with a rich set of fictional demo content for the
  Fuego restaurant. This makes analytics, order history, and the menu catalog
  feel alive and realistic from day one.

  ## Seeded Data

  ### menu_items (50 items across 6 categories)
  ### drink_items (35 items across 7 categories)
  ### staff_members (8 people with distinct roles)
  ### restaurant_tables (12 tables across 4 sections)
*/

-- ============================================================
-- MENU ITEMS
-- ============================================================
INSERT INTO menu_items (name, description, price, category, tags, is_best_seller, is_chef_special, is_high_margin, is_seasonal, display_order) VALUES

-- STARTERS
('Aguachile Negro', 'Tiger prawns cured in black chile marinade, cucumber, red onion, avocado', 18.00, 'Starters', ARRAY['signature','spicy']::text[], false, false, true, false, 10),
('Tlayuda de Chapulines', 'Crispy Oaxacan flatbread, black bean purée, chapulines, fresh cheese, salsa verde', 16.00, 'Starters', ARRAY['signature','chef-special']::text[], false, true, false, true, 20),
('Ceviche de Atún', 'Sashimi-grade tuna, habanero leche de tigre, avocado, crispy plantain', 22.00, 'Starters', ARRAY['signature']::text[], true, false, true, false, 30),
('Tostadas de Cangrejo', 'Blue crab, chipotle aioli, micro herbs, lime gel on house-made tostadas', 20.00, 'Starters', ARRAY['signature']::text[], true, false, true, false, 40),
('Sopa de Lima Yucateca', 'Traditional Yucatecan lime broth, shredded chicken, crispy tortilla strips', 14.00, 'Starters', ARRAY[]::text[], false, false, false, false, 50),
('Elote Asado', 'Charred street corn, cotija crumble, ancho crema, smoked paprika dust', 12.00, 'Starters', ARRAY['vegetarian']::text[], true, false, false, false, 60),
('Guacamole Clásico', 'Table-side guacamole, heirloom tomato, serrano, pomegranate, house chips', 16.00, 'Starters', ARRAY['vegetarian']::text[], true, false, false, false, 70),
('Queso Fundido de Huitlacoche', 'Melted manchego, truffle huitlacoche, wild mushrooms, flour tortillas', 18.00, 'Starters', ARRAY['vegetarian','signature']::text[], false, true, true, true, 80),
('Camarones al Ajillo', 'Sizzling garlic prawns, árbol chile butter, mezcal flambé, crusty bread', 24.00, 'Starters', ARRAY['spicy','signature']::text[], false, false, true, false, 90),
('Totopos con Salsa Negra', 'House-fried chips, charred tomato salsa negra, jalapeño crema', 10.00, 'Starters', ARRAY['vegetarian']::text[], false, false, false, false, 100),

-- TACOS
('Taco de Birria', 'Slow-braised Wagyu beef cheek, consommé, cilantro, white onion, salsa roja', 18.00, 'Tacos', ARRAY['best-seller','spicy']::text[], true, false, false, false, 110),
('Taco de Langosta', 'Butter-poached Maine lobster, avocado purée, mango habanero, micro cilantro', 28.00, 'Tacos', ARRAY['signature']::text[], false, false, true, false, 120),
('Taco Fungi', 'Roasted huitlacoche, wild mushroom medley, truffle crema, epazote', 16.00, 'Tacos', ARRAY['vegetarian','chef-special']::text[], false, true, false, false, 130),
('Taco de Barbacoa', 'Lamb barbacoa, salsa verde tatemada, pickled red onion, avocado', 16.00, 'Tacos', ARRAY['best-seller']::text[], true, false, false, false, 140),
('Taco de Pulpo', 'Grilled Galician octopus, smoked potato purée, chimichurri verde, charred lemon', 22.00, 'Tacos', ARRAY['signature']::text[], false, false, true, false, 150),
('Taco de Rib Eye', 'Dry-aged 60-day rib eye, salsa roja, bone marrow butter, crispy shallots', 26.00, 'Tacos', ARRAY[]::text[], false, false, true, false, 160),
('Taco de Camarón Diablo', 'Tempura prawns, diablo salsa, shaved cabbage, cilantro lime cream', 20.00, 'Tacos', ARRAY['seasonal','spicy']::text[], false, false, false, true, 170),
('Taco de Carnitas', 'Slow-roasted Duroc pork, salsa verde, pickled pineapple, crispy onion', 15.00, 'Tacos', ARRAY['best-seller']::text[], true, false, false, false, 180),
('Taco de Nopal', 'Griddled cactus, black bean, roasted corn, chipotle-honey glaze, pepitas', 14.00, 'Tacos', ARRAY['vegetarian']::text[], false, false, false, false, 190),
('Taco de Trufa Negra', 'Wagyu short rib, shaved French black truffle, black garlic aioli, chives', 32.00, 'Tacos', ARRAY['signature','chef-special']::text[], false, true, true, true, 200),
('Taco de Pato Confitado', 'Duck leg confit, tomatillo-habanero jam, pickled jalapeño, micro greens', 24.00, 'Tacos', ARRAY['seasonal']::text[], false, false, true, true, 210),
('Taco de Aguacate y Chile', 'Tempura avocado, black bean hummus, pico de gallo, serrano dressing', 15.00, 'Tacos', ARRAY['vegetarian']::text[], true, false, false, false, 220),

-- MAINS
('Mole Negro Wagyu', '200g A5 Wagyu tenderloin, 72-hour mole negro, smoked corn purée, micro herbs', 68.00, 'Mains', ARRAY['signature','best-seller']::text[], true, false, true, false, 230),
('Pescado al Fuego', 'Whole sea bass cooked over wood fire, achiote-citrus glaze, herb salsa', 48.00, 'Mains', ARRAY['signature']::text[], false, false, false, false, 240),
('Chuleta de Cerdo Ibérico', 'Iberian pork chop, mole amarillo, roasted sweet potato, pickled tomatillo', 55.00, 'Mains', ARRAY['chef-special']::text[], false, true, true, false, 250),
('Cabrito en Salsa de Chile Pasilla', 'Slow-roasted young goat, pasilla chile reduction, black beans, handmade tortillas', 58.00, 'Mains', ARRAY['seasonal']::text[], false, false, false, true, 260),
('Costilla de Res en Mole Rojo', '48-hour braised short rib, mole rojo, potato gratin, charred broccolini', 62.00, 'Mains', ARRAY[]::text[], false, false, true, false, 270),
('Langosta Entera a la Brasa', 'Whole grilled Maine lobster, garlic-butter sauce, seasonal vegetables, tortillas', 95.00, 'Mains', ARRAY['signature']::text[], false, false, true, false, 280),
('Pollo en Pipián Verde', 'Free-range chicken, pumpkin seed pipián, roasted root vegetables, epazote', 42.00, 'Mains', ARRAY['chef-special']::text[], false, true, false, false, 290),
('Filete de Robalo con Hoja Santa', 'Pan-seared sea bass, hoja santa butter sauce, grilled asparagus, citrus gel', 52.00, 'Mains', ARRAY[]::text[], false, false, false, false, 300),
('Rack de Cordero Adobado', 'Adobo-marinated lamb rack, chile negro jus, roasted garlic mash, herbs', 72.00, 'Mains', ARRAY['seasonal']::text[], false, false, true, true, 310),
('Cochinita Pibil de Domingo', 'Pit-roasted achiote pork, pickled habanero onions, black beans, fresh tortillas', 44.00, 'Mains', ARRAY['best-seller']::text[], true, false, false, false, 320),

-- DESSERTS
('Pastel de Tres Leches', 'Vanilla sponge soaked in three milks, chantilly cream, strawberry coulis', 14.00, 'Desserts', ARRAY['best-seller']::text[], true, false, false, false, 330),
('Chocolate Mexicano Fundido', 'Dark chocolate lava cake, chipotle chocolate sauce, vanilla bean ice cream', 16.00, 'Desserts', ARRAY['signature']::text[], false, false, true, false, 340),
('Helado de Elote Azul', 'Blue corn ice cream, cajeta caramel, toasted pepitas, cacao nibs', 12.00, 'Desserts', ARRAY['seasonal']::text[], false, true, false, true, 350),
('Churros con Cajeta', 'Crispy churros dusted in cinnamon sugar, warm cajeta, chocolate dipping sauce', 13.00, 'Desserts', ARRAY['best-seller']::text[], true, false, false, false, 360),
('Mango con Chile y Frambuesa', 'Chilled mango sorbet, tajín-dusted rim, raspberry coulis, fresh mint', 11.00, 'Desserts', ARRAY['seasonal','vegetarian']::text[], false, false, false, true, 370),
('Flan de Mezcal', 'Classic Mexican flan, mezcal caramel, salted pistachio praline', 14.00, 'Desserts', ARRAY['signature']::text[], false, false, true, false, 380),

-- SMALL PLATES
('Costillas de Maíz Asado', 'Charred corn ribs, ancho crema, cotija, smoked jalapeño honey', 16.00, 'Small Plates', ARRAY['vegetarian','best-seller']::text[], true, false, false, false, 390),
('Quesadillas de Trufa', 'House-made quesadillas, oaxacan cheese, shaved truffle, wild mushrooms', 24.00, 'Small Plates', ARRAY['signature','vegetarian']::text[], false, false, true, false, 400),
('Croquetas de Cangrejo Azul', 'Blue crab croquettes, chipotle remoulade, pickled cucumber, micro dill', 22.00, 'Small Plates', ARRAY['signature']::text[], false, false, true, false, 410),
('Tostadas de Atún con Aguacate', 'Sesame-crusted tuna, avocado mousse, black sesame, ponzu foam', 20.00, 'Small Plates', ARRAY['best-seller']::text[], true, false, false, false, 420),
('Alitas de Pollo en Salsa Negra', 'Crispy chicken wings, salsa negra glaze, blue cheese crema, celery', 18.00, 'Small Plates', ARRAY['spicy']::text[], false, false, false, false, 430),
('Tlacoyos de Frijoles Negros', 'Blue corn tlacoyos stuffed with black beans, salsa roja, crema, queso fresco', 15.00, 'Small Plates', ARRAY['vegetarian']::text[], false, false, false, false, 440),
('Sopes de Chorizo Ibérico', 'Thick corn sopes, Iberian chorizo, refried beans, jalapeño, crema', 17.00, 'Small Plates', ARRAY['spicy']::text[], false, false, false, false, 450),
('Gorditas de Chicharrón', 'Puffed masa cakes, chicharrón en salsa verde, pickled habanero', 14.00, 'Small Plates', ARRAY[]::text[], false, false, false, false, 460),

-- CHEF'S SPECIALS
('Tasting Menu — 7 Courses', 'Chef-curated seasonal journey: amuse, two starters, pasta, main, cheese, dessert', 145.00, 'Chef Specials', ARRAY['signature','chef-special']::text[], false, true, true, false, 470),
('Fuego Pairing Menu', '5-course menu with matched cocktail or wine per course, somm-guided', 195.00, 'Chef Specials', ARRAY['signature','best-seller']::text[], true, false, true, false, 480),
('Seasonal Market Plate', 'Chef selection of seasonal ingredients sourced from local markets', 38.00, 'Chef Specials', ARRAY['seasonal','chef-special']::text[], false, true, false, true, 490),
('El Fuego Feast for Two', 'Sharing feast: 3 starters, 4 tacos, 1 main, 1 dessert, 2 cocktails', 165.00, 'Chef Specials', ARRAY['best-seller','signature']::text[], true, false, true, false, 500);

-- ============================================================
-- DRINK ITEMS
-- ============================================================
INSERT INTO drink_items (name, description, price, category, subcategory, spirit, ingredients, tags, is_best_seller, is_high_margin, is_seasonal, display_order) VALUES

-- SIGNATURE COCKTAILS
('Fuego Negroni', 'Mezcal, Campari, sweet vermouth, orange bitters, flamed orange peel', 18.00, 'Cocktails', 'Mezcal Cocktails', 'Mezcal', ARRAY['Mezcal','Campari','Sweet Vermouth','Orange Bitters']::text[], ARRAY['signature']::text[], false, true, false, 10),
('Sangre de Agave', 'Reposado mezcal, blood orange, hibiscus, cinnamon, activated charcoal rim', 17.00, 'Cocktails', 'Mezcal Cocktails', 'Mezcal', ARRAY['Mezcal','Blood Orange','Hibiscus','Cinnamon']::text[], ARRAY['signature']::text[], false, false, false, 20),
('Midnight Jaguar', 'Sotol, blackberry shrub, black cardamom, ink squid salt rim, edible gold dust', 22.00, 'Cocktails', 'Mezcal Cocktails', 'Mezcal', ARRAY['Sotol','Blackberry Shrub','Cardamom','Lime']::text[], ARRAY['signature','best-seller']::text[], true, true, false, 30),
('Velvet Agave', 'Silver tequila, elderflower, white grape, cucumber water, rosemary foam', 20.00, 'Cocktails', 'Tequila Cocktails', 'Tequila', ARRAY['Tequila','Elderflower','White Grape','Cucumber']::text[], ARRAY['best-seller']::text[], true, true, false, 40),
('Golden Cactus', 'Reposado tequila, prickly pear, lemon, egg white, mole bitters', 16.00, 'Cocktails', 'Tequila Cocktails', 'Tequila', ARRAY['Tequila','Prickly Pear','Lemon','Egg White']::text[], ARRAY[]::text[], false, false, false, 50),
('Smoked Luna', 'Joven mezcal, lychee, kaffir lime, charcoal, smoke cloche presentation', 21.00, 'Cocktails', 'Mezcal Cocktails', 'Mezcal', ARRAY['Mezcal','Lychee','Kaffir Lime','Charcoal']::text[], ARRAY['signature','chef-special']::text[], false, true, false, 60),
('Aztec Ember', 'Añejo tequila, tamarind, dark chocolate, mulato chile, smoked salt', 19.00, 'Cocktails', 'Tequila Cocktails', 'Tequila', ARRAY['Tequila','Tamarind','Dark Chocolate','Mulato Chile']::text[], ARRAY['seasonal']::text[], false, false, true, 70),
('Sunset in Tulum', 'Blanco tequila, mango, chamoy, tajín rim, passionfruit foam', 18.00, 'Cocktails', 'Tequila Cocktails', 'Tequila', ARRAY['Tequila','Mango','Chamoy','Passionfruit']::text[], ARRAY['best-seller']::text[], true, false, false, 80),
('Black Orchid Margarita', 'Ocho Blanco, black orchid salt rim, violet liqueur, citrus, activated charcoal', 23.00, 'Cocktails', 'Tequila Cocktails', 'Tequila', ARRAY['Tequila','Violet Liqueur','Lime','Activated Charcoal']::text[], ARRAY['signature']::text[], false, true, false, 90),
('El Fuego Royale', 'Gran Centenario Añejo, champagne float, yuzu, 24k gold leaf', 28.00, 'Cocktails', 'Mezcal Cocktails', 'Mezcal', ARRAY['Mezcal','Champagne','Yuzu','Gold Leaf']::text[], ARRAY['signature']::text[], false, true, false, 100),
('Rosa de Oro', 'Patron Rosé tequila, strawberry-rose shrub, lime, sparkling wine float', 17.00, 'Cocktails', 'Tequila Cocktails', 'Tequila', ARRAY['Tequila','Rose','Strawberry','Sparkling Wine']::text[], ARRAY['seasonal']::text[], false, false, true, 110),
('Casa Obsidian', 'Rare mezcal blend, cold brew coffee, agave, dark chocolate, mole bitters', 25.00, 'Cocktails', 'Mezcal Cocktails', 'Mezcal', ARRAY['Mezcal','Cold Brew','Dark Chocolate','Agave']::text[], ARRAY['signature']::text[], false, true, false, 120),

-- FLIGHTS
('Tequila Triple Flight', 'Three premium tequilas: Blanco, Reposado, Añejo from the same distillery', 35.00, 'Flights', 'Tequila', 'Tequila', ARRAY['Blanco Tequila','Reposado Tequila','Añejo Tequila']::text[], ARRAY['best-seller']::text[], true, true, false, 130),
('Premium Mezcal Flight', 'Curated selection of four rare single-origin mezcals with tasting notes', 45.00, 'Flights', 'Mezcal', 'Mezcal', ARRAY['Espadin','Tobalá','Tepeztate','Jabalí']::text[], ARRAY['signature']::text[], false, true, false, 140),
('Agave Masters Selection', 'Six expressions spanning tequila, mezcal, sotol, and raicilla', 65.00, 'Flights', 'Premium', 'Various', ARRAY['Tequila','Mezcal','Sotol','Raicilla','Bacanora']::text[], ARRAY['signature']::text[], false, true, false, 150),

-- WINE
('Casa Madero Cabernet Sauvignon', 'Full-bodied Cabernet from Parras Valley, dark fruit, cedar, vanilla finish', 16.00, 'Wine', 'Red', '', ARRAY[]::text[], ARRAY['best-seller']::text[], true, false, false, 160),
('Viñas de Garza Tempranillo', 'Baja California Tempranillo, cherry, leather, spice, medium tannin', 18.00, 'Wine', 'Red', '', ARRAY[]::text[], ARRAY[]::text[], false, false, false, 170),
('L.A. Cetto Chardonnay', 'Valle de Guadalupe Chardonnay, tropical fruit, light oak, crisp finish', 14.00, 'Wine', 'White', '', ARRAY[]::text[], ARRAY[]::text[], false, false, false, 180),
('Bodegas Hidalgo Manzanilla', 'Dry Spanish Manzanilla sherry, chamomile, sea salt, almonds', 12.00, 'Wine', 'Sherry', '', ARRAY[]::text[], ARRAY['seasonal']::text[], false, false, true, 190),
('Monte Xanic Rosé', 'Grenache-based rosé from Valle de Guadalupe, watermelon, herbs, dry finish', 15.00, 'Wine', 'Rosé', '', ARRAY[]::text[], ARRAY['seasonal']::text[], false, false, true, 200),

-- MOCKTAILS
('Agua de Jamaica Fresca', 'Cold-pressed hibiscus, citrus, fresh mint, sparkling water, dried rose petals', 9.00, 'Mocktails', '', '', ARRAY['Hibiscus','Lime','Mint','Rose']::text[], ARRAY[]::text[], false, false, false, 210),
('Tamarindo Fizz', 'Tamarind concentrate, lime, piloncillo syrup, ginger beer, tajín rim', 10.00, 'Mocktails', '', '', ARRAY['Tamarind','Lime','Ginger Beer','Piloncillo']::text[], ARRAY['best-seller']::text[], true, false, false, 220),
('Cactus & Lime Spritz', 'Prickly pear nectar, cucumber water, lime, tonic, edible flower', 11.00, 'Mocktails', '', '', ARRAY['Prickly Pear','Cucumber','Lime','Tonic']::text[], ARRAY[]::text[], false, false, false, 230),
('Horchata de Cacao', 'House-made rice horchata blended with raw cacao and cinnamon, served iced', 10.00, 'Mocktails', '', '', ARRAY['Rice Milk','Raw Cacao','Cinnamon','Vanilla']::text[], ARRAY[]::text[], false, false, false, 240),
('Pineapple Jalapeño Cooler', 'Fresh pineapple, muddled jalapeño, agave, lime, sparkling water', 11.00, 'Mocktails', '', '', ARRAY['Pineapple','Jalapeño','Agave','Lime']::text[], ARRAY['seasonal']::text[], false, false, true, 250),

-- SPIRITS
('Don Julio 1942', 'Ultra-premium añejo tequila, 2.5 year aged, served neat with dark chocolate', 28.00, 'Spirits', 'Tequila', 'Tequila', ARRAY[]::text[], ARRAY[]::text[], false, true, false, 260),
('Clase Azul Reposado', 'Artisanal reposado tequila in hand-painted bottle, served neat or on rocks', 22.00, 'Spirits', 'Tequila', 'Tequila', ARRAY[]::text[], ARRAY[]::text[], false, true, false, 270),
('El Silencio Mezcal', 'Espadin mezcal, smoky, earthy finish, served with orange and sal de gusano', 16.00, 'Spirits', 'Mezcal', 'Mezcal', ARRAY[]::text[], ARRAY[]::text[], false, false, false, 280),
('Patron Silver', 'Classic ultra-premium Blanco tequila, served neat or with lime and salt', 14.00, 'Spirits', 'Tequila', 'Tequila', ARRAY[]::text[], ARRAY['best-seller']::text[], true, false, false, 290),

-- HOT DRINKS & NON-ALCOHOLIC
('Café de Olla', 'Traditional Mexican coffee brewed in clay pot with cinnamon and piloncillo', 6.00, 'Hot Drinks', '', '', ARRAY['Coffee','Cinnamon','Piloncillo']::text[], ARRAY[]::text[], false, false, false, 300),
('Atole de Guayaba', 'Warm masa-based drink with guava, cinnamon, and brown sugar', 7.00, 'Hot Drinks', '', '', ARRAY['Masa','Guava','Cinnamon','Brown Sugar']::text[], ARRAY['seasonal']::text[], false, false, true, 310),
('Mineral Water', 'Still or sparkling mineral water', 5.00, 'Non-Alcoholic', '', '', ARRAY[]::text[], ARRAY[]::text[], false, false, false, 320),
('Aguas Frescas del Día', 'Daily fresh-pressed agua fresca — ask your server for today selection', 8.00, 'Non-Alcoholic', '', '', ARRAY[]::text[], ARRAY[]::text[], false, false, false, 330),

-- BEER
('Modelo Especial', 'Classic Mexican lager, light and crisp', 8.00, 'Beer', 'Lager', '', ARRAY[]::text[], ARRAY['best-seller']::text[], true, false, false, 340),
('Pacifico Clara', 'Pacific coast pilsner, refreshing, smooth', 8.00, 'Beer', 'Pilsner', '', ARRAY[]::text[], ARRAY[]::text[], false, false, false, 350);

-- ============================================================
-- STAFF MEMBERS
-- ============================================================
INSERT INTO staff_members (name, role, section, email, active) VALUES
('Maria Elena Rodriguez', 'manager', 'All Sections', 'maria@fuego.com', true),
('Carlos Antonio Fuentes', 'waiter', 'Main Floor', 'carlos@fuego.com', true),
('Sofia Isabel Morales', 'waiter', 'Terrace', 'sofia@fuego.com', true),
('Diego Alejandro Vega', 'bartender', 'Bar', 'diego@fuego.com', true),
('Valentina Cruz', 'bartender', 'Bar', 'valentina@fuego.com', true),
('Miguel Angel Torres', 'host', 'Entrance', 'miguel@fuego.com', true),
('Isabella Ramirez', 'waiter', 'Main Floor', 'isabella@fuego.com', true),
('Luis Fernando Silva', 'waiter', 'Private Dining', 'luis@fuego.com', true);

-- ============================================================
-- RESTAURANT TABLES
-- ============================================================
INSERT INTO restaurant_tables (table_number, section, capacity, status, notes) VALUES
('T1', 'main_floor', 4, 'available', 'Window table, street view'),
('T2', 'main_floor', 4, 'available', 'Near fireplace'),
('T3', 'main_floor', 6, 'available', 'Central table, good for groups'),
('T4', 'main_floor', 2, 'available', 'Intimate corner booth'),
('T5', 'main_floor', 4, 'available', ''),
('T6', 'main_floor', 8, 'available', 'Large group table'),
('B1', 'bar', 2, 'available', 'Bar counter seating'),
('B2', 'bar', 2, 'available', 'Bar counter seating'),
('B3', 'bar', 3, 'available', 'Bar counter, corner'),
('P1', 'terrace', 4, 'available', 'Terrace, city view'),
('P2', 'terrace', 6, 'available', 'Terrace, large table'),
('VIP-1', 'private', 12, 'available', 'Private dining room, full AV setup');
