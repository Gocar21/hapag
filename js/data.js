// Hapag data: ingredients with typical Philippine prices (in pesos) and recipes.
//
// Prices are estimates for Metro Manila supermarkets. Each ingredient is bought
// in packs: `pack` is the pack size in the ingredient's unit and `price` is the
// cost of one pack. Items sold by weight use a 250 g (or 100 g) step.
// Recipe quantities are for 4 servings, in the ingredient's unit.

export const CATEGORIES = [
  { id: 'meat', name: 'Meat and poultry', short: 'Meat' },
  { id: 'seafood', name: 'Fish and seafood', short: 'Fish and seafood' },
  { id: 'produce', name: 'Vegetables and fruit', short: 'Vegetables' },
  { id: 'eggs', name: 'Eggs, tofu and dairy', short: 'Eggs and tofu' },
  { id: 'dry', name: 'Rice, noodles and dry goods', short: 'Rice and noodles' },
  { id: 'bakery', name: 'Bread', short: 'Bread' },
  { id: 'canned', name: 'Canned and packaged', short: 'Canned goods' },
  { id: 'condiments', name: 'Sauces and seasonings', short: 'Sauces' },
];

// measure: helps show kitchen amounts next to grams/ml.
//   { count: grams per piece, one, many }  e.g. garlic cloves
//   { tsp: grams per teaspoon }            dry seasonings
//   { cup: grams per cup }                 rice, flour, beans
export const INGREDIENTS = {
  // Meat and poultry
  pork_kasim:     { name: 'Pork shoulder (kasim)', cat: 'meat', unit: 'g', pack: 250, price: 88, byWeight: true },
  pork_liempo:    { name: 'Pork belly (liempo)', cat: 'meat', unit: 'g', pack: 250, price: 98, byWeight: true },
  pork_chop:      { name: 'Pork chops', cat: 'meat', unit: 'g', pack: 250, price: 85, byWeight: true },
  ground_pork:    { name: 'Ground pork (giniling)', cat: 'meat', unit: 'g', pack: 250, price: 80, byWeight: true },
  pork_liver:     { name: 'Pork liver', cat: 'meat', unit: 'g', pack: 250, price: 55, byWeight: true },
  chicken_cut:    { name: 'Chicken, cut into serving pieces', cat: 'meat', unit: 'g', pack: 250, price: 53, byWeight: true },
  chicken_breast: { name: 'Chicken breast', cat: 'meat', unit: 'g', pack: 250, price: 65, byWeight: true },
  chicken_liver:  { name: 'Chicken liver', cat: 'meat', unit: 'g', pack: 250, price: 45, byWeight: true },
  beef_chuck:     { name: 'Beef brisket or chuck (kenchi)', cat: 'meat', unit: 'g', pack: 250, price: 125, byWeight: true },
  beef_shank:     { name: 'Beef shank with marrow bone (bulalo cut)', cat: 'meat', unit: 'g', pack: 250, price: 115, byWeight: true },
  beef_sirloin:   { name: 'Beef sirloin, thinly sliced', cat: 'meat', unit: 'g', pack: 250, price: 135, byWeight: true },
  longganisa:     { name: 'Longganisa', cat: 'meat', unit: 'pc', pack: 12, price: 140 },
  tocino:         { name: 'Pork tocino', cat: 'meat', unit: 'g', pack: 450, price: 135 },
  hotdog:         { name: 'Hotdogs', single: 'Hotdog', cat: 'meat', unit: 'pc', pack: 10, price: 115 },
  bacon:          { name: 'Bacon', cat: 'meat', unit: 'g', pack: 200, price: 120 },

  // Fish and seafood
  bangus:     { name: 'Bangus (milkfish), deboned and butterflied', cat: 'seafood', unit: 'pc', pack: 1, price: 110 },
  shrimp:     { name: 'Shrimp (suahe)', cat: 'seafood', unit: 'g', pack: 250, price: 120, byWeight: true },
  galunggong: { name: 'Galunggong (round scad)', cat: 'seafood', unit: 'g', pack: 250, price: 65, byWeight: true },
  tuyo:       { name: 'Tuyo (dried herring)', cat: 'seafood', unit: 'pc', pack: 10, price: 50 },

  // Vegetables and fruit
  garlic:        { name: 'Garlic (bawang)', cat: 'produce', unit: 'g', pack: 100, price: 15, byWeight: true, measure: { count: 5, one: 'clove', many: 'cloves' } },
  onion:         { name: 'Red onion (sibuyas)', cat: 'produce', unit: 'g', pack: 250, price: 38, byWeight: true, measure: { count: 100, one: 'medium onion', many: 'medium onions' } },
  tomato:        { name: 'Tomatoes (kamatis)', cat: 'produce', unit: 'g', pack: 250, price: 22, byWeight: true, measure: { count: 80, one: 'medium tomato', many: 'medium tomatoes' } },
  ginger:        { name: 'Ginger (luya)', cat: 'produce', unit: 'g', pack: 100, price: 15, byWeight: true, measure: { count: 15, one: 'thumb-sized piece', many: 'thumb-sized pieces' } },
  potato:        { name: 'Potatoes (patatas)', cat: 'produce', unit: 'g', pack: 250, price: 28, byWeight: true, measure: { count: 150, one: 'medium potato', many: 'medium potatoes' } },
  carrot:        { name: 'Carrots', cat: 'produce', unit: 'g', pack: 250, price: 25, byWeight: true, measure: { count: 120, one: 'medium carrot', many: 'medium carrots' } },
  cabbage:       { name: 'Cabbage (repolyo)', cat: 'produce', unit: 'g', pack: 500, price: 40, byWeight: true, measure: { count: 1000, one: 'head', many: 'heads' } },
  broccoli:      { name: 'Broccoli', cat: 'produce', unit: 'g', pack: 250, price: 60, byWeight: true },
  baguio_beans:  { name: 'Baguio beans (green beans)', cat: 'produce', unit: 'g', pack: 250, price: 30, byWeight: true },
  kalabasa:      { name: 'Kalabasa (squash)', cat: 'produce', unit: 'g', pack: 250, price: 15, byWeight: true },
  okra:          { name: 'Okra', cat: 'produce', unit: 'g', pack: 250, price: 20, byWeight: true },
  pechay:        { name: 'Pechay', cat: 'produce', unit: 'bundle', pack: 1, price: 25 },
  kangkong:      { name: 'Kangkong (water spinach)', cat: 'produce', unit: 'bundle', pack: 1, price: 20 },
  sitaw:         { name: 'Sitaw (string beans)', cat: 'produce', unit: 'bundle', pack: 1, price: 25 },
  malunggay:     { name: 'Malunggay leaves', cat: 'produce', unit: 'bundle', pack: 1, price: 10 },
  celery:        { name: 'Celery', cat: 'produce', unit: 'bundle', pack: 1, price: 20 },
  spring_onion:  { name: 'Spring onions (dahon ng sibuyas)', cat: 'produce', unit: 'bundle', pack: 1, price: 10 },
  lemongrass:    { name: 'Tanglad (lemongrass)', cat: 'produce', unit: 'bundle', pack: 1, price: 10 },
  talong:        { name: 'Talong (eggplant)', cat: 'produce', unit: 'pc', pack: 1, price: 12 },
  ampalaya:      { name: 'Ampalaya (bitter gourd)', cat: 'produce', unit: 'pc', pack: 1, price: 30 },
  sayote:        { name: 'Sayote (chayote)', cat: 'produce', unit: 'pc', pack: 1, price: 15 },
  green_papaya:  { name: 'Green papaya', cat: 'produce', unit: 'pc', pack: 1, price: 30 },
  labanos:       { name: 'Labanos (radish)', cat: 'produce', unit: 'pc', pack: 1, price: 20 },
  patola:        { name: 'Patola (sponge gourd)', cat: 'produce', unit: 'pc', pack: 1, price: 25 },
  bell_pepper:   { name: 'Bell pepper', cat: 'produce', unit: 'pc', pack: 1, price: 25 },
  corn:          { name: 'Sweet corn (mais)', cat: 'produce', unit: 'pc', pack: 1, price: 20 },
  siling_haba:   { name: 'Siling haba (long green chili)', cat: 'produce', unit: 'pc', pack: 10, price: 15 },
  siling_labuyo: { name: 'Siling labuyo (bird’s eye chili)', cat: 'produce', unit: 'pc', pack: 20, price: 10 },
  calamansi:     { name: 'Calamansi', cat: 'produce', unit: 'pc', pack: 20, price: 25 },

  // Eggs, tofu and dairy
  egg:       { name: 'Eggs', single: 'Egg', cat: 'eggs', unit: 'pc', pack: 6, price: 51 },
  tokwa:     { name: 'Tokwa (firm tofu)', cat: 'eggs', unit: 'pc', pack: 1, price: 20 },
  evap_milk: { name: 'Evaporated milk', cat: 'eggs', unit: 'ml', pack: 370, price: 42 },
  cheese:    { name: 'Cheese (block)', cat: 'eggs', unit: 'g', pack: 160, price: 62 },
  cream:     { name: 'All-purpose cream', cat: 'eggs', unit: 'ml', pack: 250, price: 70 },

  // Rice, noodles and dry goods
  rice:           { name: 'Rice (well-milled)', cat: 'dry', unit: 'g', pack: 1000, price: 52, measure: { cup: 185 } },
  glutinous_rice: { name: 'Malagkit (glutinous rice)', cat: 'dry', unit: 'g', pack: 500, price: 45, measure: { cup: 200 } },
  spaghetti:      { name: 'Spaghetti pasta', cat: 'dry', unit: 'g', pack: 500, price: 58 },
  macaroni:       { name: 'Elbow macaroni', cat: 'dry', unit: 'g', pack: 400, price: 42 },
  canton:         { name: 'Pancit canton noodles', cat: 'dry', unit: 'g', pack: 250, price: 36 },
  bihon:          { name: 'Bihon (rice noodles)', cat: 'dry', unit: 'g', pack: 250, price: 32 },
  misua:          { name: 'Misua (fine wheat noodles)', cat: 'dry', unit: 'g', pack: 100, price: 18 },
  lumpia_wrapper: { name: 'Lumpia wrappers', cat: 'dry', unit: 'pc', pack: 25, price: 42 },
  monggo:         { name: 'Monggo (mung beans)', cat: 'dry', unit: 'g', pack: 500, price: 65, measure: { cup: 200 } },
  tablea:         { name: 'Tablea (cacao tablets)', cat: 'dry', unit: 'g', pack: 100, price: 55 },
  flour:          { name: 'All-purpose flour', cat: 'dry', unit: 'g', pack: 500, price: 38, measure: { cup: 125 } },
  baking_powder:  { name: 'Baking powder', cat: 'dry', unit: 'g', pack: 50, price: 22, measure: { tsp: 4 } },
  gabi_leaves:    { name: 'Dried gabi (taro) leaves', cat: 'dry', unit: 'g', pack: 100, price: 45 },
  skewers:        { name: 'Bamboo skewers', cat: 'dry', unit: 'pc', pack: 50, price: 20 },

  // Bread
  pandesal: { name: 'Pandesal', cat: 'bakery', unit: 'pc', pack: 10, price: 40 },

  // Canned and packaged
  coconut_milk:   { name: 'Coconut milk (gata)', cat: 'canned', unit: 'ml', pack: 200, price: 30 },
  tomato_sauce:   { name: 'Tomato sauce', cat: 'canned', unit: 'g', pack: 200, price: 22 },
  liver_spread:   { name: 'Liver spread', cat: 'canned', unit: 'g', pack: 85, price: 32 },
  banana_ketchup: { name: 'Banana ketchup', cat: 'canned', unit: 'g', pack: 320, price: 34, measure: { tsp: 5.7 } },
  peanut_butter:  { name: 'Peanut butter', cat: 'canned', unit: 'g', pack: 340, price: 85, measure: { tsp: 5.3 } },
  chicken_cube:   { name: 'Chicken broth cube', cat: 'canned', unit: 'pc', pack: 1, price: 9 },

  // Sauces and seasonings
  oyster_sauce:  { name: 'Oyster sauce', cat: 'condiments', unit: 'g', pack: 156, price: 38, measure: { tsp: 6 } },
  bagoong:       { name: 'Bagoong alamang (shrimp paste)', cat: 'condiments', unit: 'g', pack: 250, price: 65, measure: { tsp: 5.7 } },
  bagoong_isda:  { name: 'Bagoong isda (fermented fish sauce)', cat: 'condiments', unit: 'ml', pack: 350, price: 45 },
  sinigang_mix:  { name: 'Sinigang mix (sampalok)', cat: 'condiments', unit: 'pc', pack: 1, price: 22 },
  curry_powder:  { name: 'Curry powder', cat: 'condiments', unit: 'g', pack: 25, price: 30, measure: { tsp: 2 } },
  atsuete:       { name: 'Atsuete (annatto) powder', cat: 'condiments', unit: 'g', pack: 10, price: 15, measure: { tsp: 2.5 } },
  chili_garlic:  { name: 'Chili garlic sauce', cat: 'condiments', unit: 'g', pack: 100, price: 45, measure: { tsp: 5 } },

  // Pantry basics (most kitchens already have these)
  cooking_oil:  { name: 'Cooking oil', cat: 'condiments', unit: 'ml', pack: 1000, price: 125, pantry: true },
  soy_sauce:    { name: 'Soy sauce (toyo)', cat: 'condiments', unit: 'ml', pack: 1000, price: 60, pantry: true },
  vinegar:      { name: 'Cane vinegar (suka)', cat: 'condiments', unit: 'ml', pack: 1000, price: 45, pantry: true },
  fish_sauce:   { name: 'Fish sauce (patis)', cat: 'condiments', unit: 'ml', pack: 350, price: 32, pantry: true },
  salt:         { name: 'Salt (asin)', cat: 'condiments', unit: 'g', pack: 500, price: 20, pantry: true, measure: { tsp: 6 } },
  pepper:       { name: 'Black pepper (paminta)', cat: 'condiments', unit: 'g', pack: 25, price: 25, pantry: true, measure: { tsp: 2.3 } },
  sugar:        { name: 'Brown sugar (asukal)', cat: 'condiments', unit: 'g', pack: 500, price: 45, pantry: true, measure: { tsp: 4.2 } },
  bay_leaves:   { name: 'Laurel (bay leaves)', single: 'Laurel (bay leaf)', cat: 'condiments', unit: 'pc', pack: 20, price: 12, pantry: true },
  cornstarch:   { name: 'Cornstarch', cat: 'condiments', unit: 'g', pack: 200, price: 25, pantry: true, measure: { tsp: 2.7 } },
};

// Where you shop changes prices. `cats` says how each store compares with the
// prices above (a big supermarket = 1) for each section of the list.
// Wet markets are usually cheapest for fish, vegetables and meat, and rice
// from the bigasan; packaged goods cost a little more there. O!Save is a
// discount grocery, cheapest for canned goods and sauces. LCC is a regional
// supermarket chain (Bicol and nearby provinces). These are rough estimates.
const same = (x) => Object.fromEntries(CATEGORIES.map((c) => [c.id, x]));
export const STORES = [
  { id: 'palengke', name: 'Palengke (wet market)', short: 'Palengke', cats: { meat: 0.9, seafood: 0.85, produce: 0.8, eggs: 0.92, dry: 0.95, bakery: 0.92, canned: 1.05, condiments: 1.03 } },
  { id: 'osave', name: 'O!Save', short: 'O!Save', cats: { meat: 0.99, seafood: 1, produce: 0.97, eggs: 0.95, dry: 0.93, bakery: 0.98, canned: 0.9, condiments: 0.91 } },
  { id: 'puregold', name: 'Puregold', short: 'Puregold', cats: { meat: 0.96, seafood: 0.97, produce: 0.96, eggs: 0.94, dry: 0.94, bakery: 0.97, canned: 0.93, condiments: 0.94 } },
  { id: 'savemore', name: 'Savemore', short: 'Savemore', cats: { ...same(0.98), eggs: 0.97, canned: 0.97 } },
  { id: 'lcc', name: 'LCC Supermarket', short: 'LCC', cats: { meat: 0.96, seafood: 0.95, produce: 0.96, eggs: 0.96, dry: 0.97, bakery: 0.98, canned: 0.98, condiments: 0.98 } },
  { id: 'waltermart', name: 'WalterMart', short: 'WalterMart', cats: same(0.99) },
  { id: 'sm', name: 'SM Supermarket', short: 'SM', cats: same(1) },
  { id: 'robinsons', name: 'Robinsons Supermarket', short: 'Robinsons', cats: same(1.03) },
];

export const MEALS = [
  { id: 'breakfast', name: 'Breakfast' },
  { id: 'lunch', name: 'Lunch' },
  { id: 'dinner', name: 'Dinner' },
];

export const PROTEINS = {
  chicken: 'Chicken',
  pork: 'Pork',
  beef: 'Beef',
  fish: 'Fish and seafood',
  egg: 'Eggs',
  veg: 'Vegetables',
};

// Uncooked rice per person for one meal served with rice.
export const RICE_PER_PERSON = 100;

const LD = ['lunch', 'dinner'];
const ALL = ['breakfast', 'lunch', 'dinner'];

// i(id, qty, note, optional)
const i = (id, qty, note = '', optional = false) => ({ id, qty, note, optional });

export const RECIPES = [
  {
    id: 'chicken-adobo', name: 'Chicken adobo', local: 'Adobong manok', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 50, rice: true,
    blurb: 'Chicken braised in vinegar, soy sauce, garlic and bay leaves until the sauce turns glossy.',
    ingredients: [i('chicken_cut', 1000), i('garlic', 40, 'crushed'), i('soy_sauce', 100), i('vinegar', 100), i('bay_leaves', 3), i('pepper', 2, 'cracked'), i('sugar', 10), i('cooking_oil', 15)],
    steps: [
      'Mix the chicken with the soy sauce, half the garlic and the pepper. Leave it for 20 minutes.',
      'Heat the oil in a pot and fry the rest of the garlic until golden.',
      'Lift the chicken out of the marinade, add it to the pot and brown it for 5 minutes.',
      'Pour in the marinade, 1/2 cup water and the bay leaves, and bring to a boil.',
      'Add the vinegar and let it boil for 2 minutes without stirring, so the sharp taste cooks off.',
      'Cover and simmer for 25 to 30 minutes until the chicken is tender. Stir in the sugar and reduce the sauce to your liking.',
    ],
  },
  {
    id: 'pork-adobo', name: 'Pork adobo', local: 'Adobong baboy', cuisine: 'filipino', meals: LD, protein: 'pork', time: 70, rice: true,
    blurb: 'Pork shoulder simmered in soy sauce and vinegar, then fried in its own fat until the edges crisp.',
    ingredients: [i('pork_kasim', 750, 'cut into 2-inch cubes'), i('garlic', 40, 'crushed'), i('soy_sauce', 100), i('vinegar', 100), i('bay_leaves', 3), i('pepper', 2, 'cracked'), i('sugar', 10), i('cooking_oil', 15)],
    steps: [
      'Put the pork, soy sauce, half the garlic, bay leaves, pepper and 1 cup water in a pot. Bring to a boil.',
      'Add the vinegar and boil for 2 minutes without stirring.',
      'Cover and simmer for 40 minutes until the pork is tender, adding a little water if it dries out.',
      'Lift out the pork. In a pan, heat the oil and fry the rest of the garlic, then add the pork and fry until the edges brown.',
      'Pour the sauce back in with the sugar and simmer until it thickens. Serve with rice.',
    ],
  },
  {
    id: 'adobong-kangkong', name: 'Kangkong adobo with tofu', local: 'Adobong kangkong', cuisine: 'filipino', meals: LD, protein: 'veg', time: 20, rice: true,
    blurb: 'Water spinach cooked quickly in garlic, soy sauce and vinegar, with crisp fried tofu.',
    ingredients: [i('kangkong', 2, 'leaves and stems separated'), i('tokwa', 2, 'cubed'), i('garlic', 20, 'minced'), i('onion', 50, 'sliced'), i('soy_sauce', 45), i('vinegar', 30), i('sugar', 5), i('pepper', 1), i('cooking_oil', 45)],
    steps: [
      'Pat the tofu dry and fry the cubes in the oil until golden on all sides. Set aside.',
      'Leave about 1 tablespoon of oil in the pan. Fry the garlic and onion until soft.',
      'Add the kangkong stems, soy sauce and vinegar. Let it boil for 1 minute without stirring.',
      'Add the leaves, sugar and pepper and toss just until the leaves wilt.',
      'Return the tofu, toss once and serve right away.',
    ],
  },
  {
    id: 'sinigang-na-baboy', name: 'Pork sinigang', local: 'Sinigang na baboy', cuisine: 'filipino', meals: LD, protein: 'pork', time: 75, rice: true,
    blurb: 'A sour tamarind soup with tender pork, radish, string beans, eggplant and kangkong.',
    ingredients: [i('pork_kasim', 750, 'cubed, or use pork ribs'), i('onion', 100, 'quartered'), i('tomato', 160, 'quartered'), i('labanos', 1, 'sliced'), i('sitaw', 1, 'cut in 2-inch lengths'), i('talong', 1, 'sliced'), i('kangkong', 1), i('siling_haba', 2), i('sinigang_mix', 1), i('fish_sauce', 30)],
    steps: [
      'Put the pork, onion and tomatoes in a pot with 2 litres of water. Bring to a boil and skim off the scum.',
      'Cover and simmer for 45 minutes until the pork is tender.',
      'Add the radish and cook for 5 minutes, then the string beans and eggplant for 4 minutes more.',
      'Stir in the sinigang mix and the long green chilies. Season with fish sauce.',
      'Add the kangkong, turn off the heat and cover for 1 minute. Serve hot.',
    ],
  },
  {
    id: 'sinigang-na-hipon', name: 'Shrimp sinigang', local: 'Sinigang na hipon', cuisine: 'filipino', meals: LD, protein: 'fish', time: 30, rice: true,
    blurb: 'Quick, bright sour soup with shrimp, radish, okra and kangkong.',
    ingredients: [i('shrimp', 500, 'trimmed'), i('onion', 100, 'quartered'), i('tomato', 160, 'quartered'), i('labanos', 1, 'sliced'), i('okra', 125), i('sitaw', 1, 'cut in 2-inch lengths'), i('kangkong', 1), i('siling_haba', 2), i('sinigang_mix', 1), i('fish_sauce', 20)],
    steps: [
      'Boil the onion and tomatoes in 1.5 litres of water for 5 minutes.',
      'Add the radish and cook for 5 minutes, then the string beans and okra for 3 minutes.',
      'Stir in the sinigang mix and the long green chilies.',
      'Add the shrimp and cook for 2 to 3 minutes, just until they turn pink.',
      'Season with fish sauce, add the kangkong, turn off the heat and serve.',
    ],
  },
  {
    id: 'tinola', name: 'Chicken tinola', local: 'Tinolang manok', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 45, rice: true,
    blurb: 'Light ginger broth with chicken, green papaya and malunggay leaves.',
    ingredients: [i('chicken_cut', 1000), i('ginger', 30, 'cut into strips'), i('garlic', 15, 'crushed'), i('onion', 100, 'sliced'), i('green_papaya', 1, 'peeled and cut into wedges, or use sayote'), i('malunggay', 1, 'leaves only'), i('chicken_cube', 1), i('fish_sauce', 30), i('pepper', 1), i('cooking_oil', 15)],
    steps: [
      'Heat the oil and fry the ginger, garlic and onion until fragrant.',
      'Add the chicken and fish sauce and stir for 5 minutes until the chicken turns opaque.',
      'Pour in 1.5 litres of water and add the broth cube. Simmer for 25 minutes.',
      'Add the papaya and cook for 8 minutes until just tender.',
      'Season with pepper, add the malunggay leaves and turn off the heat.',
    ],
  },
  {
    id: 'nilagang-baka', name: 'Beef nilaga', local: 'Nilagang baka', cuisine: 'filipino', meals: LD, protein: 'beef', time: 120, rice: true,
    blurb: 'Slow-boiled beef soup with corn, potatoes, cabbage and pechay.',
    ingredients: [i('beef_chuck', 750, 'cubed'), i('onion', 100, 'quartered'), i('pepper', 2, 'whole peppercorns if you have them'), i('corn', 2, 'cut into 3 pieces each'), i('potato', 300, 'halved'), i('cabbage', 500, 'cut into wedges'), i('pechay', 1), i('fish_sauce', 30)],
    steps: [
      'Cover the beef with water, bring to a boil for 5 minutes, then drain and rinse to keep the soup clear.',
      'Return the beef to the pot with 2.5 litres of fresh water, the onion and pepper.',
      'Simmer, covered, for 1 1/2 hours until the beef is tender.',
      'Add the corn and potatoes and cook for 15 minutes.',
      'Add the cabbage for 5 minutes and the pechay for 2 minutes. Season with fish sauce.',
    ],
  },
  {
    id: 'bulalo', name: 'Bulalo', local: 'Bulalo', cuisine: 'filipino', meals: LD, protein: 'beef', time: 180, rice: true,
    blurb: 'Beef shank and marrow bone simmered for hours into a rich, clear soup.',
    ingredients: [i('beef_shank', 1000), i('onion', 100, 'quartered'), i('pepper', 2, 'whole peppercorns if you have them'), i('corn', 2, 'cut into 3 pieces each'), i('cabbage', 500, 'cut into wedges'), i('pechay', 1), i('fish_sauce', 30)],
    steps: [
      'Boil the beef shank in water for 5 minutes, then drain and rinse.',
      'Put it back in the pot with 3 litres of fresh water, the onion and pepper.',
      'Simmer gently, covered, for 2 1/2 hours until the meat is falling off the bone. Skim the fat now and then.',
      'Add the corn and cook for 10 minutes, then the cabbage for 5 minutes.',
      'Add the pechay, season with fish sauce and serve straight from the pot.',
    ],
  },
  {
    id: 'kare-kare', name: 'Kare-kare', local: 'Kare-kare', cuisine: 'filipino', meals: LD, protein: 'beef', time: 150, rice: true,
    blurb: 'Tender beef in a thick peanut sauce, with vegetables and shrimp paste on the side.',
    ingredients: [i('beef_chuck', 750, 'cubed'), i('peanut_butter', 120), i('rice', 30, 'toasted and ground, to thicken'), i('atsuete', 5), i('onion', 100, 'chopped'), i('garlic', 20, 'minced'), i('sitaw', 1, 'cut in 2-inch lengths'), i('talong', 2, 'sliced'), i('pechay', 1), i('bagoong', 120, 'for serving'), i('fish_sauce', 15), i('cooking_oil', 30)],
    steps: [
      'Simmer the beef in 2 litres of water for 1 1/2 to 2 hours until tender. Keep 1 litre of the broth.',
      'Toast the uncooked rice in a dry pan until golden, then grind it fine.',
      'Heat the oil with the atsuete until it turns red. Fry the garlic and onion in it.',
      'Add the beef and broth, the peanut butter and the ground rice. Simmer for 10 minutes until thick, and season with fish sauce.',
      'Blanch the string beans, eggplant and pechay in boiling water for 2 minutes and arrange them over the stew.',
      'Serve with bagoong on the side.',
    ],
  },
  {
    id: 'bistek-tagalog', name: 'Beefsteak with onions', local: 'Bistek Tagalog', cuisine: 'filipino', meals: LD, protein: 'beef', time: 60, rice: true,
    blurb: 'Thin beef slices in a soy and calamansi sauce, topped with soft onion rings.',
    ingredients: [i('beef_sirloin', 500), i('soy_sauce', 80), i('calamansi', 10, 'juiced'), i('garlic', 15, 'minced'), i('pepper', 1), i('onion', 250, 'cut into rings'), i('sugar', 5), i('cooking_oil', 30)],
    steps: [
      'Marinate the beef in the soy sauce, calamansi juice, garlic and pepper for 30 minutes.',
      'Heat the oil and fry the onion rings for 1 minute. Set aside.',
      'Lift the beef out of the marinade and sear it in batches over high heat.',
      'Pour in the marinade, 1/2 cup water and the sugar. Simmer for 10 minutes until the beef is tender.',
      'Top with the onion rings and simmer for 1 more minute.',
    ],
  },
  {
    id: 'pork-menudo', name: 'Pork menudo', local: 'Menudo', cuisine: 'filipino', meals: LD, protein: 'pork', time: 60, rice: true,
    blurb: 'Diced pork and liver in tomato sauce with potatoes, carrots and bell pepper.',
    ingredients: [i('pork_kasim', 500, 'diced small'), i('pork_liver', 150, 'diced small'), i('potato', 250, 'diced'), i('carrot', 150, 'diced'), i('bell_pepper', 1, 'diced'), i('tomato_sauce', 200), i('onion', 100, 'chopped'), i('garlic', 15, 'minced'), i('soy_sauce', 30), i('calamansi', 4, 'juiced'), i('hotdog', 2, 'sliced', true), i('bay_leaves', 2), i('sugar', 5), i('cooking_oil', 30)],
    steps: [
      'Marinate the pork in the soy sauce and calamansi juice for 15 minutes.',
      'Fry the potatoes and carrots in the oil until lightly browned. Set aside.',
      'In the same pan, fry the garlic and onion, then add the pork and cook until it browns.',
      'Add the tomato sauce, 1 cup water and the bay leaves. Cover and simmer for 30 minutes.',
      'Add the liver and hotdogs and cook for 5 minutes.',
      'Stir in the potatoes, carrots, bell pepper and sugar. Cook for 5 minutes and season to taste.',
    ],
  },
  {
    id: 'chicken-afritada', name: 'Chicken afritada', local: 'Afritadang manok', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 50, rice: true,
    blurb: 'Chicken stewed in tomato sauce with potatoes, carrots and bell pepper.',
    ingredients: [i('chicken_cut', 1000), i('potato', 300, 'quartered'), i('carrot', 150, 'cut into chunks'), i('bell_pepper', 1, 'cut into strips'), i('tomato_sauce', 200), i('onion', 100, 'chopped'), i('garlic', 15, 'minced'), i('fish_sauce', 15), i('bay_leaves', 2), i('sugar', 5), i('cooking_oil', 30)],
    steps: [
      'Brown the chicken in the oil. Set aside.',
      'Fry the garlic and onion in the same pan until soft.',
      'Return the chicken, add the fish sauce, tomato sauce, 1 cup water and bay leaves. Simmer, covered, for 20 minutes.',
      'Add the potatoes and carrots and cook for 12 minutes until tender.',
      'Add the bell pepper and sugar and cook for 3 minutes more.',
    ],
  },
  {
    id: 'beef-kaldereta', name: 'Beef kaldereta', local: 'Kalderetang baka', cuisine: 'filipino', meals: LD, protein: 'beef', time: 120, rice: true,
    blurb: 'Rich tomato beef stew thickened with liver spread and cheese, with a little chili heat.',
    ingredients: [i('beef_chuck', 750, 'cubed'), i('potato', 300, 'cubed'), i('carrot', 150, 'cubed'), i('bell_pepper', 1, 'cut into strips'), i('tomato_sauce', 200), i('liver_spread', 85), i('cheese', 50, 'grated'), i('siling_labuyo', 3, 'chopped'), i('onion', 100, 'chopped'), i('garlic', 20, 'minced'), i('bay_leaves', 2), i('cooking_oil', 30)],
    steps: [
      'Fry the garlic and onion in the oil, then add the beef and brown it.',
      'Add the tomato sauce, 2 cups water and the bay leaves. Cover and simmer for 1 1/2 hours until tender, adding water as needed.',
      'Add the potatoes and carrots and cook for 15 minutes.',
      'Stir in the liver spread and chilies and simmer for 5 minutes until thick.',
      'Add the bell pepper and cheese and cook until the cheese melts.',
    ],
  },
  {
    id: 'pinakbet', name: 'Pinakbet', local: 'Pinakbet', cuisine: 'filipino', meals: LD, protein: 'pork', time: 35, rice: true,
    blurb: 'Ilocano mixed vegetables with shrimp paste and a little crisp pork belly.',
    ingredients: [i('pork_liempo', 200, 'sliced thin'), i('kalabasa', 250, 'cubed'), i('sitaw', 1, 'cut in 2-inch lengths'), i('talong', 2, 'sliced'), i('ampalaya', 1, 'seeded and sliced'), i('okra', 250), i('tomato', 160, 'chopped'), i('onion', 100, 'chopped'), i('garlic', 15, 'minced'), i('bagoong', 60), i('cooking_oil', 15)],
    steps: [
      'Fry the pork in the oil until browned and some fat renders.',
      'Add the garlic, onion and tomatoes and cook until soft. Stir in the bagoong.',
      'Add the squash and 1 cup water. Cover and cook for 5 minutes.',
      'Add the string beans, eggplant, okra and bitter gourd. Cover and cook for 6 to 8 minutes without stirring too much, so the vegetables keep their shape.',
      'Toss gently and taste for salt before serving.',
    ],
  },
  {
    id: 'laing', name: 'Laing', local: 'Laing', cuisine: 'filipino', meals: LD, protein: 'pork', time: 60, rice: true,
    blurb: 'Bicolano dried taro leaves slow-cooked in coconut milk with chili and pork.',
    ingredients: [i('gabi_leaves', 100), i('coconut_milk', 800), i('pork_liempo', 150, 'chopped'), i('ginger', 30, 'minced'), i('garlic', 15, 'minced'), i('onion', 100, 'chopped'), i('bagoong', 30), i('siling_labuyo', 5), i('siling_haba', 3)],
    steps: [
      'Put the coconut milk, pork, ginger, garlic, onion and bagoong in a wide pan. Bring to a simmer and cook for 10 minutes.',
      'Lay the dried leaves on top. Do not stir; let them soak in the sauce for 10 minutes.',
      'Cover and simmer over low heat for 30 to 40 minutes, stirring now and then, until the leaves are soft and oil appears on the surface.',
      'Add the chilies and cook for 5 minutes more.',
    ],
  },
  {
    id: 'ginataang-kalabasa', name: 'Squash and string beans in coconut milk', local: 'Ginataang kalabasa at sitaw', cuisine: 'filipino', meals: LD, protein: 'fish', time: 30, rice: true,
    blurb: 'Sweet squash, string beans and shrimp in a creamy coconut sauce.',
    ingredients: [i('kalabasa', 500, 'cubed'), i('sitaw', 1, 'cut in 2-inch lengths'), i('talong', 1, 'sliced'), i('shrimp', 200), i('coconut_milk', 400), i('onion', 50, 'chopped'), i('garlic', 15, 'minced'), i('fish_sauce', 15), i('cooking_oil', 15)],
    steps: [
      'Fry the garlic and onion in the oil until soft.',
      'Add the coconut milk and squash. Simmer for 8 minutes until the squash is almost tender.',
      'Add the string beans and eggplant and cook for 4 minutes.',
      'Add the shrimp and cook for 2 to 3 minutes until pink. Season with fish sauce.',
    ],
  },
  {
    id: 'ginisang-monggo', name: 'Mung bean stew', local: 'Ginisang monggo', cuisine: 'filipino', meals: LD, protein: 'pork', time: 70, rice: true,
    blurb: 'Creamy mung beans with pork, tomatoes and malunggay. A classic Friday dish.',
    ingredients: [i('monggo', 250, 'rinsed'), i('ground_pork', 150), i('tomato', 160, 'chopped'), i('onion', 50, 'chopped'), i('garlic', 15, 'minced'), i('malunggay', 1, 'leaves only'), i('fish_sauce', 20), i('cooking_oil', 15)],
    steps: [
      'Boil the mung beans in 1.5 litres of water for 40 to 45 minutes until soft and starting to split.',
      'In another pan, fry the garlic, onion and tomatoes in the oil until soft.',
      'Add the pork and cook until browned. Season with fish sauce.',
      'Stir the pork into the beans and simmer for 10 minutes, adding water if it gets too thick.',
      'Add the malunggay leaves, turn off the heat and serve.',
    ],
  },
  {
    id: 'tortang-talong', name: 'Eggplant omelette', local: 'Tortang talong', cuisine: 'filipino', meals: ALL, protein: 'egg', time: 25, rice: true,
    blurb: 'Grilled eggplants flattened and fried in beaten egg.',
    ingredients: [i('talong', 4), i('egg', 4), i('salt', 2), i('pepper', 1), i('cooking_oil', 60), i('banana_ketchup', 50, 'for serving', true)],
    steps: [
      'Grill the eggplants over a flame or in a dry pan, turning often, until the skin is charred and the flesh is soft.',
      'Let them cool a little, peel off the skin and flatten each one with a fork, keeping the stem on.',
      'Beat the eggs with the salt and pepper in a wide plate.',
      'Dip each eggplant in the egg, then fry in hot oil for 2 to 3 minutes per side until golden. Spoon extra egg on top as it cooks.',
      'Serve with banana ketchup.',
    ],
  },
  {
    id: 'lumpiang-shanghai', name: 'Pork spring rolls', local: 'Lumpiang Shanghai', cuisine: 'filipino', meals: LD, protein: 'pork', time: 60, rice: true,
    blurb: 'Thin, crisp rolls filled with seasoned ground pork and carrots.',
    ingredients: [i('ground_pork', 500), i('carrot', 100, 'finely chopped'), i('onion', 100, 'finely chopped'), i('garlic', 15, 'minced'), i('egg', 1), i('salt', 4), i('pepper', 1), i('lumpia_wrapper', 25), i('cooking_oil', 300, 'for frying'), i('banana_ketchup', 80, 'for dipping', true)],
    steps: [
      'Mix the pork, carrot, onion, garlic, egg, salt and pepper in a bowl.',
      'Put 1 tablespoon of filling along one edge of a wrapper. Fold in the sides and roll tightly, sealing the end with a dab of water.',
      'Heat the oil in a deep pan over medium heat.',
      'Fry the rolls in batches for 4 to 5 minutes, turning, until golden and cooked through.',
      'Drain on paper towels and serve with banana ketchup or sweet chili sauce.',
    ],
  },
  {
    id: 'pancit-bihon', name: 'Rice noodles with chicken and vegetables', local: 'Pancit bihon', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 40, rice: false,
    blurb: 'Thin rice noodles tossed with chicken, cabbage and carrots, finished with calamansi.',
    ingredients: [i('bihon', 250), i('chicken_breast', 250), i('cabbage', 250, 'shredded'), i('carrot', 100, 'cut into strips'), i('baguio_beans', 125, 'sliced'), i('onion', 50, 'sliced'), i('garlic', 15, 'minced'), i('soy_sauce', 60), i('chicken_cube', 1), i('calamansi', 6, 'for serving'), i('pepper', 1), i('cooking_oil', 30)],
    steps: [
      'Soak the bihon in water for 10 minutes, then drain.',
      'Boil the chicken in 3 cups of water for 15 minutes. Shred it and keep the broth.',
      'Fry the garlic and onion in the oil, then add the chicken, carrots and beans and cook for 2 minutes.',
      'Add 2 cups of the broth, the soy sauce, broth cube and pepper. Bring to a boil.',
      'Add the noodles and cabbage and toss until the noodles soak up the liquid.',
      'Serve with calamansi.',
    ],
  },
  {
    id: 'pancit-canton', name: 'Stir-fried egg noodles', local: 'Pancit canton', cuisine: 'filipino', meals: LD, protein: 'pork', time: 35, rice: false,
    blurb: 'Thick egg noodles stir-fried with pork, cabbage, carrots and celery.',
    ingredients: [i('canton', 250), i('pork_kasim', 250, 'cut into thin strips'), i('cabbage', 250, 'shredded'), i('carrot', 100, 'cut into strips'), i('celery', 1, 'sliced'), i('onion', 50, 'sliced'), i('garlic', 15, 'minced'), i('oyster_sauce', 30), i('soy_sauce', 45), i('chicken_cube', 1), i('calamansi', 6, 'for serving'), i('cooking_oil', 30)],
    steps: [
      'Fry the garlic and onion in the oil, add the pork and cook until browned.',
      'Add 2 1/2 cups water, the broth cube, soy sauce and oyster sauce. Bring to a boil.',
      'Add the carrots and celery and cook for 2 minutes.',
      'Add the noodles and toss until they soften and soak up most of the liquid.',
      'Add the cabbage and toss for 1 minute more. Serve with calamansi.',
    ],
  },
  {
    id: 'arroz-caldo', name: 'Chicken rice porridge', local: 'Arroz caldo', cuisine: 'filipino', meals: ALL, protein: 'chicken', time: 60, rice: false,
    blurb: 'Ginger rice porridge with chicken, toasted garlic, egg and calamansi.',
    ingredients: [i('chicken_cut', 500), i('rice', 200, 'rinsed'), i('glutinous_rice', 50, 'rinsed'), i('ginger', 40, 'cut into strips'), i('garlic', 30, 'minced'), i('onion', 50, 'chopped'), i('chicken_cube', 1), i('fish_sauce', 30), i('egg', 4, 'hard-boiled'), i('spring_onion', 1, 'chopped'), i('calamansi', 6, 'for serving'), i('cooking_oil', 30)],
    steps: [
      'Fry half the garlic in the oil until golden and crisp. Set it aside for topping.',
      'In the same pot, fry the rest of the garlic, the ginger and onion. Add the chicken and fish sauce and cook for 5 minutes.',
      'Add both kinds of rice and stir for 1 minute.',
      'Pour in 2 litres of water and add the broth cube. Simmer for 30 to 35 minutes, stirring often so it does not stick, until thick.',
      'Serve topped with the egg, spring onions and toasted garlic, with calamansi on the side.',
    ],
  },
  {
    id: 'champorado', name: 'Chocolate rice porridge with tuyo', local: 'Champorado at tuyo', cuisine: 'filipino', meals: ['breakfast'], protein: 'fish', time: 35, rice: false,
    blurb: 'Sweet chocolate porridge made with tablea, served with milk and salty fried tuyo.',
    ingredients: [i('glutinous_rice', 250, 'rinsed'), i('tablea', 100), i('sugar', 100), i('evap_milk', 150, 'for drizzling'), i('tuyo', 4), i('cooking_oil', 30)],
    steps: [
      'Boil the glutinous rice in 1.5 litres of water for 15 minutes, stirring often.',
      'Add the tablea and stir until it melts.',
      'Add the sugar and cook for 10 minutes more until thick, stirring so it does not stick.',
      'Fry the tuyo in the oil for about 1 minute per side.',
      'Serve the champorado in bowls with a swirl of evaporated milk, with tuyo on the side.',
    ],
  },
  {
    id: 'tapsilog', name: 'Beef tapa with garlic rice and egg', local: 'Tapsilog', cuisine: 'filipino', meals: ['breakfast', 'lunch'], protein: 'beef', time: 30, rice: false,
    blurb: 'Sweet-salty cured beef with sinangag and a fried egg. Marinate the night before.',
    ingredients: [i('beef_sirloin', 400), i('soy_sauce', 45), i('calamansi', 4, 'juiced'), i('sugar', 15), i('garlic', 40, 'minced'), i('pepper', 1), i('rice', 400, 'cooked the day before'), i('egg', 4), i('salt', 3), i('cooking_oil', 45), i('vinegar', 30, 'for dipping', true)],
    steps: [
      'Marinate the beef with the soy sauce, calamansi, sugar, pepper and a quarter of the garlic. Refrigerate overnight.',
      'Fry the rest of the garlic in 2 tablespoons of oil until golden. Add the cold rice and salt and stir-fry for 5 minutes.',
      'Fry the beef in a little oil over high heat until browned and the marinade caramelizes.',
      'Fry the eggs sunny side up.',
      'Serve the tapa with garlic rice, egg and spiced vinegar for dipping.',
    ],
  },
  {
    id: 'longsilog', name: 'Longganisa with garlic rice and egg', local: 'Longsilog', cuisine: 'filipino', meals: ['breakfast', 'lunch'], protein: 'pork', time: 25, rice: false,
    blurb: 'Sweet garlicky sausages with sinangag and fried eggs.',
    ingredients: [i('longganisa', 8), i('rice', 400, 'cooked the day before'), i('garlic', 25, 'minced'), i('egg', 4), i('salt', 3), i('cooking_oil', 30), i('vinegar', 30, 'for dipping', true)],
    steps: [
      'Put the longganisa in a pan with 1/2 cup water. Simmer until the water evaporates, then let them fry in their own fat until browned.',
      'Fry the garlic in 2 tablespoons of oil until golden. Add the cold rice and salt and stir-fry for 5 minutes.',
      'Fry the eggs.',
      'Serve together with vinegar for dipping.',
    ],
  },
  {
    id: 'tocilog', name: 'Tocino with garlic rice and egg', local: 'Tocilog', cuisine: 'filipino', meals: ['breakfast', 'lunch'], protein: 'pork', time: 25, rice: false,
    blurb: 'Sweet cured pork, caramelized in the pan, with sinangag, egg and fresh tomato.',
    ingredients: [i('tocino', 450), i('rice', 400, 'cooked the day before'), i('garlic', 25, 'minced'), i('egg', 4), i('tomato', 80, 'sliced', true), i('salt', 3), i('cooking_oil', 30)],
    steps: [
      'Put the tocino in a pan with 1/4 cup water. Simmer until the water evaporates, then fry until caramelized. Watch it closely; the sugar burns fast.',
      'Fry the garlic in 2 tablespoons of oil until golden. Add the cold rice and salt and stir-fry for 5 minutes.',
      'Fry the eggs.',
      'Serve with sliced tomato.',
    ],
  },
  {
    id: 'daing-na-bangus', name: 'Vinegar-marinated fried milkfish', local: 'Daing na bangus', cuisine: 'filipino', meals: ALL, protein: 'fish', time: 25, rice: true,
    blurb: 'Butterflied bangus marinated in vinegar and garlic, fried until crisp.',
    ingredients: [i('bangus', 2), i('vinegar', 120), i('garlic', 30, 'crushed'), i('pepper', 2), i('salt', 6), i('cooking_oil', 60), i('tomato', 160, 'sliced, for serving', true), i('onion', 50, 'sliced, for serving', true)],
    steps: [
      'Put the fish skin side down in a dish. Add the vinegar, garlic, pepper and salt. Cover and refrigerate for at least 3 hours or overnight.',
      'Drain the fish well and pat dry.',
      'Fry flesh side down in hot oil for 4 to 5 minutes, then turn and fry until the skin is crisp.',
      'Serve with sliced tomatoes and onions and a little of the vinegar for dipping.',
    ],
  },
  {
    id: 'chicken-inasal', name: 'Grilled chicken inasal', local: 'Chicken inasal', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 60, rice: true,
    blurb: 'Bacolod-style chicken marinated in lemongrass, calamansi and vinegar, basted with annatto oil.',
    ingredients: [i('chicken_cut', 1000, 'leg quarters are best'), i('lemongrass', 1, 'pounded and chopped'), i('calamansi', 10, 'juiced'), i('vinegar', 60), i('garlic', 30, 'minced'), i('ginger', 20, 'grated'), i('salt', 6), i('sugar', 10), i('pepper', 1), i('atsuete', 5), i('cooking_oil', 45)],
    steps: [
      'Mix the lemongrass, calamansi juice, vinegar, garlic, ginger, salt, sugar and pepper. Marinate the chicken for at least 2 hours.',
      'Warm the oil with the atsuete over low heat for 2 minutes to make annatto oil.',
      'Grill the chicken over medium coals for 25 to 30 minutes, turning often and basting with the annatto oil.',
      'The chicken is done when the juices run clear at the thickest part. Serve with rice and a dip of soy sauce, calamansi and chili.',
    ],
  },
  {
    id: 'sisig', name: 'Pork sisig', local: 'Sisig', cuisine: 'filipino', meals: LD, protein: 'pork', time: 75, rice: true,
    blurb: 'Kapampangan chopped crispy pork with onions, chili and calamansi, served sizzling.',
    ingredients: [i('pork_liempo', 500), i('chicken_liver', 125), i('onion', 200, 'finely chopped'), i('siling_labuyo', 4, 'chopped'), i('calamansi', 8, 'juiced'), i('soy_sauce', 30), i('bay_leaves', 2), i('salt', 3), i('pepper', 1), i('egg', 1), i('cooking_oil', 15)],
    steps: [
      'Boil the pork with the bay leaves and salt for 30 minutes. Drain and pat dry.',
      'Grill or pan-fry the pork until crisp on all sides, then chop it finely.',
      'Fry the chicken liver in the oil until cooked, and mash it.',
      'Combine the pork, liver, onion, chili, soy sauce, calamansi and pepper in a hot pan and stir-fry for 3 minutes.',
      'Crack the egg on top just before serving and stir it in at the table.',
    ],
  },
  {
    id: 'lechon-kawali', name: 'Crispy fried pork belly', local: 'Lechon kawali', cuisine: 'filipino', meals: LD, protein: 'pork', time: 90, rice: true,
    blurb: 'Boiled, dried and deep-fried pork belly with crackling skin, served with a vinegar dip.',
    ingredients: [i('pork_liempo', 750, 'in one or two slabs'), i('bay_leaves', 3), i('pepper', 2), i('salt', 10), i('garlic', 20, 'crushed'), i('cooking_oil', 300, 'for frying'), i('vinegar', 60, 'for dipping'), i('onion', 50, 'chopped, for dipping')],
    steps: [
      'Boil the pork with the bay leaves, pepper, garlic and half the salt for 40 minutes until tender.',
      'Drain, rub the skin with the rest of the salt and let it dry for at least 30 minutes, ideally uncovered in the fridge for a few hours.',
      'Deep-fry in hot oil for 10 to 15 minutes until the skin blisters and crisps. Use a splatter guard; it pops.',
      'Rest for 5 minutes, then chop into pieces.',
      'Serve with vinegar mixed with chopped onion.',
    ],
  },
  {
    id: 'sopas', name: 'Creamy chicken macaroni soup', local: 'Sopas', cuisine: 'filipino', meals: ALL, protein: 'chicken', time: 40, rice: false,
    blurb: 'Comforting milky macaroni soup with chicken, hotdogs, carrots and cabbage.',
    ingredients: [i('macaroni', 200), i('chicken_breast', 250), i('hotdog', 3, 'sliced'), i('carrot', 100, 'diced'), i('cabbage', 250, 'shredded'), i('celery', 1, 'sliced'), i('evap_milk', 370), i('onion', 50, 'chopped'), i('garlic', 15, 'minced'), i('chicken_cube', 1), i('fish_sauce', 15), i('pepper', 1), i('cooking_oil', 15)],
    steps: [
      'Boil the chicken in 2 litres of water for 15 minutes. Shred it and keep the broth.',
      'In a pot, fry the garlic and onion in the oil. Add the chicken and hotdogs and cook for 2 minutes.',
      'Pour in the broth, add the broth cube and bring to a boil. Add the macaroni and carrots and cook for 10 minutes.',
      'Add the cabbage and celery and cook for 3 minutes.',
      'Lower the heat, stir in the evaporated milk, and season with fish sauce and pepper. Do not let it boil hard after adding the milk.',
    ],
  },
  {
    id: 'tokwat-baboy', name: 'Fried tofu and pork in soy-vinegar', local: 'Tokwa’t baboy', cuisine: 'filipino', meals: LD, protein: 'pork', time: 50, rice: true,
    blurb: 'Crisp tofu and tender pork tossed in a tangy soy, vinegar and onion sauce.',
    ingredients: [i('tokwa', 3), i('pork_liempo', 300), i('bay_leaves', 1), i('salt', 3), i('onion', 100, 'chopped'), i('soy_sauce', 60), i('vinegar', 60), i('sugar', 5), i('siling_labuyo', 3, 'chopped'), i('spring_onion', 1, 'chopped'), i('pepper', 1), i('cooking_oil', 200, 'for frying')],
    steps: [
      'Boil the pork with the bay leaves and salt for 30 minutes. Drain and cut into bite-sized pieces.',
      'Pat the tofu dry, fry until golden and crisp, then cut into cubes.',
      'Mix the soy sauce, vinegar, sugar, onion, chili, spring onion and pepper.',
      'Toss the pork and tofu with the sauce, or serve the sauce on the side.',
    ],
  },
  {
    id: 'bicol-express', name: 'Bicol express', local: 'Bicol express', cuisine: 'filipino', meals: LD, protein: 'pork', time: 50, rice: true,
    blurb: 'Pork belly cooked down in coconut milk with plenty of green chilies and shrimp paste.',
    ingredients: [i('pork_liempo', 500, 'cut into strips'), i('coconut_milk', 400), i('siling_haba', 10, 'sliced'), i('siling_labuyo', 5, 'chopped'), i('bagoong', 45), i('onion', 100, 'chopped'), i('garlic', 20, 'minced'), i('ginger', 15, 'minced'), i('cooking_oil', 15)],
    steps: [
      'Fry the pork in the oil until lightly browned and some fat renders.',
      'Add the garlic, onion and ginger and cook until soft. Stir in the bagoong.',
      'Pour in the coconut milk and simmer, uncovered, for 25 to 30 minutes until the pork is tender and the sauce thickens.',
      'Add the chilies and cook for 5 minutes more.',
    ],
  },
  {
    id: 'chopsuey', name: 'Mixed vegetable stir-fry', local: 'Chopsuey', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 30, rice: true,
    blurb: 'Crisp-tender vegetables and chicken in a light, glossy oyster sauce.',
    ingredients: [i('chicken_breast', 200, 'sliced thin'), i('cabbage', 250, 'cut into squares'), i('carrot', 100, 'sliced'), i('sayote', 1, 'sliced'), i('baguio_beans', 125, 'sliced'), i('bell_pepper', 1, 'sliced'), i('onion', 50, 'sliced'), i('garlic', 15, 'minced'), i('oyster_sauce', 30), i('chicken_cube', 1), i('cornstarch', 10, 'mixed with 2 tbsp water'), i('cooking_oil', 15)],
    steps: [
      'Fry the garlic and onion in the oil. Add the chicken and cook until it turns white.',
      'Add the carrots, sayote and beans with 1/2 cup water and the broth cube. Cover and cook for 3 minutes.',
      'Add the cabbage and bell pepper and the oyster sauce. Toss for 2 minutes.',
      'Stir in the cornstarch mixture and cook until the sauce turns glossy.',
    ],
  },
  {
    id: 'filipino-spaghetti', name: 'Filipino-style spaghetti', local: 'Pinoy spaghetti', cuisine: 'filipino', meals: LD, protein: 'pork', time: 45, rice: false,
    blurb: 'Sweet-style meat sauce with hotdogs and grated cheese. The birthday-party favourite.',
    ingredients: [i('spaghetti', 500), i('ground_pork', 300), i('hotdog', 4, 'sliced'), i('tomato_sauce', 400), i('banana_ketchup', 160), i('onion', 100, 'chopped'), i('garlic', 20, 'minced'), i('sugar', 20), i('salt', 3), i('cheese', 80, 'grated'), i('cooking_oil', 15)],
    steps: [
      'Cook the spaghetti in salted boiling water according to the pack. Drain.',
      'Fry the garlic and onion in the oil, then add the pork and cook until browned.',
      'Add the hotdogs, tomato sauce, banana ketchup, sugar and 1/2 cup water. Simmer for 15 minutes.',
      'Taste and adjust salt and sugar.',
      'Spoon the sauce over the pasta and top with grated cheese.',
    ],
  },
  {
    id: 'pork-bbq', name: 'Pork barbecue skewers', local: 'Inihaw na baboy (BBQ)', cuisine: 'filipino', meals: LD, protein: 'pork', time: 45, rice: true,
    blurb: 'Sweet, sticky grilled pork skewers basted with a ketchup and soy glaze. Marinate overnight.',
    ingredients: [i('pork_kasim', 750, 'sliced thin'), i('soy_sauce', 120), i('banana_ketchup', 120), i('calamansi', 8, 'juiced'), i('sugar', 50), i('garlic', 30, 'minced'), i('pepper', 2), i('skewers', 16, 'soaked in water'), i('cooking_oil', 30)],
    steps: [
      'Mix the soy sauce, half the banana ketchup, calamansi, sugar, garlic and pepper. Marinate the pork overnight.',
      'Thread the pork onto the soaked skewers.',
      'Make the basting sauce: mix 1/2 cup of the marinade with the rest of the ketchup and the oil, and simmer it for 3 minutes.',
      'Grill over medium coals for 4 to 5 minutes per side, basting often, until slightly charred and cooked through.',
    ],
  },
  {
    id: 'ginisang-ampalaya', name: 'Bitter gourd with egg', local: 'Ginisang ampalaya', cuisine: 'filipino', meals: LD, protein: 'egg', time: 25, rice: true,
    blurb: 'Thinly sliced bitter gourd sauteed with tomatoes and scrambled egg.',
    ingredients: [i('ampalaya', 2, 'seeded and sliced thin'), i('egg', 3, 'beaten'), i('tomato', 160, 'chopped'), i('onion', 50, 'sliced'), i('garlic', 15, 'minced'), i('salt', 5), i('fish_sauce', 10), i('pepper', 1), i('cooking_oil', 15)],
    steps: [
      'Rub the bitter gourd slices with the salt, leave them for 10 minutes, then squeeze and rinse. This takes away some of the bitterness.',
      'Fry the garlic, onion and tomatoes in the oil until soft.',
      'Add the bitter gourd and cook for 3 to 4 minutes. Season with fish sauce and pepper.',
      'Pour in the egg, wait a few seconds, then stir gently until it sets.',
    ],
  },
  {
    id: 'chicken-curry', name: 'Filipino chicken curry', local: 'Chicken curry', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 50, rice: true,
    blurb: 'Mild, creamy coconut curry with chicken, potatoes, carrots and bell pepper.',
    ingredients: [i('chicken_cut', 1000), i('potato', 300, 'cubed'), i('carrot', 150, 'cubed'), i('bell_pepper', 1, 'cut into squares'), i('coconut_milk', 400), i('curry_powder', 15), i('onion', 100, 'chopped'), i('garlic', 15, 'minced'), i('ginger', 15, 'minced'), i('fish_sauce', 20), i('cooking_oil', 30)],
    steps: [
      'Fry the potatoes and carrots in the oil until lightly browned. Set aside.',
      'Fry the garlic, onion and ginger, then add the chicken and brown it. Season with fish sauce.',
      'Stir in the curry powder for 1 minute, then add the coconut milk and 1/2 cup water. Simmer, covered, for 20 minutes.',
      'Add the potatoes and carrots and cook for 8 minutes.',
      'Add the bell pepper and cook for 2 minutes more.',
    ],
  },
  {
    id: 'pork-giniling', name: 'Ground pork with potatoes and carrots', local: 'Giniling na baboy', cuisine: 'filipino', meals: LD, protein: 'pork', time: 35, rice: true,
    blurb: 'Ground pork simmered in tomato sauce with diced potatoes and carrots. Quick and kid-friendly.',
    ingredients: [i('ground_pork', 500), i('potato', 250, 'diced small'), i('carrot', 150, 'diced small'), i('tomato_sauce', 200), i('onion', 100, 'chopped'), i('garlic', 15, 'minced'), i('soy_sauce', 30), i('fish_sauce', 10), i('pepper', 1), i('cooking_oil', 15)],
    steps: [
      'Fry the garlic and onion in the oil until soft.',
      'Add the pork and cook until browned, breaking up the lumps.',
      'Add the soy sauce, fish sauce, tomato sauce and 1/2 cup water. Simmer for 10 minutes.',
      'Add the potatoes and carrots and simmer, covered, for 10 to 12 minutes until tender. Season with pepper.',
    ],
  },
  {
    id: 'misua-patola', name: 'Misua and patola soup with meatballs', local: 'Misua at patola', cuisine: 'filipino', meals: LD, protein: 'pork', time: 25, rice: true,
    blurb: 'Light soup of fine noodles, sponge gourd and little pork meatballs.',
    ingredients: [i('misua', 100), i('patola', 2, 'peeled and sliced'), i('ground_pork', 200), i('egg', 1), i('garlic', 15, 'minced'), i('onion', 50, 'chopped'), i('fish_sauce', 20), i('pepper', 1), i('cooking_oil', 15)],
    steps: [
      'Mix the pork with the egg and a pinch of pepper. Roll into small balls.',
      'Fry the garlic and onion in the oil, then pour in 1.5 litres of water and bring to a boil.',
      'Drop in the meatballs and simmer for 8 minutes.',
      'Add the patola and cook for 3 minutes.',
      'Add the misua and cook for 1 minute only. Season with fish sauce and serve.',
    ],
  },
  {
    id: 'ginataang-manok', name: 'Chicken in coconut milk', local: 'Ginataang manok', cuisine: 'filipino', meals: LD, protein: 'chicken', time: 50, rice: true,
    blurb: 'Chicken simmered in coconut milk with ginger, green papaya, chili and malunggay.',
    ingredients: [i('chicken_cut', 1000), i('coconut_milk', 400), i('green_papaya', 1, 'cut into wedges'), i('ginger', 30, 'cut into strips'), i('garlic', 15, 'minced'), i('onion', 100, 'sliced'), i('siling_haba', 3), i('malunggay', 1, 'leaves only'), i('fish_sauce', 20), i('cooking_oil', 15)],
    steps: [
      'Fry the garlic, onion and ginger in the oil until fragrant.',
      'Add the chicken and fish sauce and cook for 5 minutes.',
      'Pour in the coconut milk and 1/2 cup water. Simmer, covered, for 20 minutes.',
      'Add the papaya and chilies and cook for 8 minutes until the papaya is tender.',
      'Add the malunggay leaves and turn off the heat.',
    ],
  },
  {
    id: 'dinengdeng', name: 'Ilocano vegetable soup with fried fish', local: 'Dinengdeng', cuisine: 'filipino', meals: LD, protein: 'fish', time: 30, rice: true,
    blurb: 'Garden vegetables simmered in a fermented fish broth and topped with fried galunggong.',
    ingredients: [i('galunggong', 250), i('kalabasa', 250, 'cubed'), i('sitaw', 1, 'cut in 2-inch lengths'), i('okra', 125), i('talong', 1, 'sliced'), i('malunggay', 1, 'leaves only'), i('tomato', 80, 'sliced'), i('onion', 50, 'sliced'), i('ginger', 10, 'sliced'), i('bagoong_isda', 60), i('salt', 2), i('cooking_oil', 30)],
    steps: [
      'Season the fish with the salt and fry it in the oil until crisp. Set aside.',
      'Boil 1 litre of water with the ginger, onion and tomato. Add the bagoong isda and simmer for 3 minutes.',
      'Add the squash and cook for 5 minutes, then the string beans, okra and eggplant for 4 minutes.',
      'Add the malunggay and the fried fish, simmer for 1 minute and serve.',
    ],
  },
  {
    id: 'sinangag-itlog', name: 'Garlic rice and fried egg', local: 'Sinangag at itlog', cuisine: 'filipino', meals: ['breakfast'], protein: 'egg', time: 15, rice: false,
    blurb: 'The simplest Filipino breakfast: day-old rice fried in garlic, with a fried egg and tomatoes.',
    ingredients: [i('rice', 400, 'cooked the day before'), i('garlic', 30, 'minced'), i('egg', 4), i('salt', 3), i('tomato', 160, 'sliced'), i('cooking_oil', 45)],
    steps: [
      'Break up the cold rice with your hands so there are no lumps.',
      'Fry the garlic in 2 tablespoons of oil over medium heat until golden. Take out half for topping.',
      'Add the rice and salt and stir-fry for 5 minutes until hot.',
      'Fry the eggs in the rest of the oil.',
      'Serve the rice topped with crisp garlic, with the eggs and tomatoes on the side.',
    ],
  },

  // International dishes made with ingredients easy to find in the Philippines
  {
    id: 'fried-chicken', name: 'Crispy fried chicken', local: 'Pritong manok', cuisine: 'international', meals: LD, protein: 'chicken', time: 50, rice: true,
    blurb: 'Calamansi-marinated chicken in a light, crunchy flour coating.',
    ingredients: [i('chicken_cut', 1000), i('calamansi', 4, 'juiced'), i('salt', 8), i('pepper', 2), i('egg', 1), i('flour', 150), i('cornstarch', 30), i('cooking_oil', 300, 'for frying')],
    steps: [
      'Season the chicken with the calamansi juice, half the salt and the pepper. Leave for 20 minutes.',
      'Beat the egg with 1/4 cup water. Mix the flour, cornstarch and the rest of the salt in another bowl.',
      'Dip each piece in the egg, then roll it in the flour mixture.',
      'Fry in oil over medium heat for 12 to 15 minutes, turning, until deep golden and the juices run clear.',
      'Drain on a rack or paper towels.',
    ],
  },
  {
    id: 'fried-rice', name: 'Egg fried rice with hotdog', local: 'Yangchow-style fried rice', cuisine: 'international', meals: ALL, protein: 'pork', time: 20, rice: false,
    blurb: 'Day-old rice stir-fried with egg, hotdog, carrots and spring onions.',
    ingredients: [i('rice', 400, 'cooked the day before'), i('egg', 3, 'beaten'), i('hotdog', 3, 'diced'), i('carrot', 80, 'diced small'), i('spring_onion', 1, 'chopped'), i('garlic', 15, 'minced'), i('soy_sauce', 20), i('salt', 3), i('pepper', 1), i('cooking_oil', 30)],
    steps: [
      'Scramble the egg in a little oil until just set. Set aside.',
      'Fry the garlic, hotdog and carrots in the rest of the oil for 3 minutes.',
      'Add the rice and stir-fry over high heat for 5 minutes.',
      'Add the soy sauce, salt, pepper, egg and spring onions and toss for 1 minute.',
    ],
  },
  {
    id: 'mapo-tofu', name: 'Mapo tofu', local: 'Mapo tofu', cuisine: 'international', meals: LD, protein: 'pork', time: 25, rice: true,
    blurb: 'Sichuan-style tofu in a spicy, savoury ground pork sauce.',
    ingredients: [i('tokwa', 4, 'cubed'), i('ground_pork', 200), i('chili_garlic', 30), i('garlic', 15, 'minced'), i('ginger', 10, 'minced'), i('soy_sauce', 30), i('oyster_sauce', 15), i('sugar', 5), i('cornstarch', 10, 'mixed with 2 tbsp water'), i('spring_onion', 1, 'chopped'), i('cooking_oil', 15)],
    steps: [
      'Simmer the tofu cubes in salted water for 2 minutes to firm them up. Drain.',
      'Fry the garlic and ginger in the oil, then add the pork and cook until browned.',
      'Stir in the chili garlic sauce, soy sauce, oyster sauce, sugar and 1 cup water.',
      'Add the tofu and simmer gently for 5 minutes.',
      'Stir in the cornstarch mixture until the sauce thickens. Top with spring onions.',
    ],
  },
  {
    id: 'beef-broccoli', name: 'Beef and broccoli', local: 'Beef with broccoli', cuisine: 'international', meals: LD, protein: 'beef', time: 25, rice: true,
    blurb: 'Tender beef and bright broccoli in a glossy oyster sauce.',
    ingredients: [i('beef_sirloin', 400), i('broccoli', 500, 'cut into florets'), i('oyster_sauce', 45), i('soy_sauce', 30), i('garlic', 15, 'minced'), i('ginger', 10, 'minced'), i('sugar', 5), i('cornstarch', 15), i('cooking_oil', 30)],
    steps: [
      'Toss the beef with the soy sauce and two-thirds of the cornstarch. Leave for 15 minutes.',
      'Blanch the broccoli in boiling water for 1 minute and drain.',
      'Sear the beef in hot oil in batches until browned. Set aside.',
      'Fry the garlic and ginger, then add the oyster sauce, sugar and 1/2 cup water mixed with the rest of the cornstarch.',
      'When the sauce thickens, add the beef and broccoli and toss to coat.',
    ],
  },
  {
    id: 'carbonara', name: 'Creamy bacon carbonara', local: 'Pinoy carbonara', cuisine: 'international', meals: LD, protein: 'pork', time: 30, rice: false,
    blurb: 'The creamy, party-style carbonara: spaghetti in a bacon, cream and cheese sauce.',
    ingredients: [i('spaghetti', 500), i('bacon', 200, 'chopped'), i('cream', 250), i('evap_milk', 370), i('cheese', 80, 'grated'), i('garlic', 15, 'minced'), i('onion', 50, 'chopped'), i('pepper', 2), i('salt', 3), i('cooking_oil', 15)],
    steps: [
      'Cook the spaghetti in salted boiling water according to the pack. Drain.',
      'Fry the bacon in the oil until crisp. Set aside some for topping.',
      'Fry the garlic and onion in the bacon fat until soft.',
      'Lower the heat, add the cream, evaporated milk and most of the cheese, and stir until smooth. Do not let it boil.',
      'Toss the pasta in the sauce, season with pepper, and top with bacon and the rest of the cheese.',
    ],
  },
  {
    id: 'pancakes', name: 'Fluffy pancakes', local: 'Pancake', cuisine: 'international', meals: ['breakfast'], protein: 'egg', time: 25, rice: false,
    blurb: 'Thick pancakes made with evaporated milk, served with a quick brown-sugar syrup.',
    ingredients: [i('flour', 250), i('baking_powder', 15), i('sugar', 100, 'some for the syrup'), i('salt', 2), i('egg', 2), i('evap_milk', 185, 'mixed with 3/4 cup water'), i('cooking_oil', 45)],
    steps: [
      'Make the syrup: simmer 1/2 cup brown sugar with 1/4 cup water for 3 minutes.',
      'Mix the flour, baking powder, 2 tablespoons of sugar and the salt.',
      'Whisk the eggs, diluted milk and 3 tablespoons of oil, then stir into the flour just until combined. A few lumps are fine.',
      'Cook 1/4 cup of batter at a time on a lightly oiled pan over medium-low heat until bubbles form, then flip and cook 1 minute more.',
      'Serve with the syrup.',
    ],
  },
  {
    id: 'shakshuka', name: 'Eggs in tomato sauce', local: 'Shakshuka', cuisine: 'international', meals: ['breakfast', 'dinner'], protein: 'egg', time: 30, rice: false,
    blurb: 'Eggs gently poached in a spiced tomato and bell pepper sauce, with pandesal for dipping.',
    ingredients: [i('tomato', 750, 'chopped'), i('onion', 100, 'chopped'), i('bell_pepper', 1, 'chopped'), i('garlic', 15, 'minced'), i('siling_labuyo', 1, 'chopped', true), i('egg', 6), i('salt', 4), i('pepper', 1), i('cooking_oil', 30), i('pandesal', 8)],
    steps: [
      'Fry the onion and bell pepper in the oil for 5 minutes until soft. Add the garlic and chili.',
      'Add the tomatoes, salt and pepper and simmer for 12 to 15 minutes until thick.',
      'Make 6 small wells in the sauce and crack an egg into each.',
      'Cover and cook over low heat for 5 to 7 minutes until the whites set.',
      'Serve from the pan with warm pandesal.',
    ],
  },
  {
    id: 'omelette', name: 'Cheese omelette with tomatoes', local: 'Torta', cuisine: 'international', meals: ['breakfast'], protein: 'egg', time: 15, rice: false,
    blurb: 'Soft folded omelette with melted cheese, tomato and onion, with pandesal.',
    ingredients: [i('egg', 6), i('cheese', 50, 'grated'), i('tomato', 160, 'diced'), i('onion', 50, 'diced'), i('salt', 2), i('pepper', 1), i('cooking_oil', 15), i('pandesal', 8)],
    steps: [
      'Beat the eggs with the salt and pepper.',
      'Soften the onion and tomato in the oil for 2 minutes, then spread them out in the pan.',
      'Pour in the eggs and cook over medium-low heat, pulling the edges in, until mostly set.',
      'Scatter the cheese over one half, fold, and cook for 1 minute more.',
      'Cut into 4 and serve with pandesal.',
    ],
  },
  {
    id: 'pork-chops', name: 'Pan-fried pork chops', local: 'Pritong porkchop', cuisine: 'international', meals: LD, protein: 'pork', time: 30, rice: true,
    blurb: 'Calamansi and garlic pork chops fried until golden, with a soy-calamansi dip.',
    ingredients: [i('pork_chop', 750), i('calamansi', 6, 'juiced'), i('soy_sauce', 30), i('garlic', 15, 'minced'), i('salt', 4), i('pepper', 1), i('cooking_oil', 60)],
    steps: [
      'Season the chops with half the calamansi juice, the garlic, salt and pepper. Leave for 15 minutes.',
      'Pat dry and fry in hot oil for 5 to 6 minutes per side until golden and cooked through.',
      'Mix the soy sauce with the rest of the calamansi juice for dipping.',
    ],
  },
];
