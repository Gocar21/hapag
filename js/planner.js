// Planning and pricing logic. No DOM access here, so it can be tested in Node.
import { INGREDIENTS, RECIPES, STORES, MEALS, CATEGORIES, RICE_PER_PERSON } from './data.js';

export const BASE_SERVINGS = 4;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Ingredients that rule a dish out for each "avoid" choice.
export const AVOID = {
  pork: { label: 'No pork', ids: ['pork_kasim', 'pork_liempo', 'pork_chop', 'ground_pork', 'pork_liver', 'longganisa', 'tocino', 'hotdog', 'bacon'] },
  beef: { label: 'No beef', ids: ['beef_chuck', 'beef_shank', 'beef_sirloin'] },
  seafood: { label: 'No fish or shrimp', ids: ['shrimp', 'bangus', 'galunggong', 'tuyo', 'bagoong', 'bagoong_isda'] },
};

export const DEFAULT_SETTINGS = {
  budget: 3500,
  people: 4,
  store: 'palengke',
  store2: '', // optional second store; each item is bought where it's cheaper
  fare: 40, // what a second stop costs in fare, for the savings advice
  meals: ['lunch', 'dinner'],
  filipinoOnly: false,
  avoid: [],
  includeRice: true,
  havePantry: true,
};

const RECIPE_BY_ID = new Map(RECIPES.map((r) => [r.id, r]));

export const getRecipe = (id) => RECIPE_BY_ID.get(id);
export const getStore = (id) => STORES.find((s) => s.id === id) || STORES[0];

// Prices the cook typed in themselves, per pack: { storeId: { ingId: price } }.
// They replace Hapag's estimates everywhere: plans, totals, tips and downloads.
let myPrices = {};
export function setMyPrices(raw) {
  const clean = {};
  for (const [storeId, items] of Object.entries(raw || {})) {
    if (!STORES.some((st) => st.id === storeId) || !items || typeof items !== 'object') continue;
    for (const [ingId, v] of Object.entries(items)) {
      const n = Number(v);
      if (INGREDIENTS[ingId] && Number.isFinite(n) && n > 0 && n < 1e6) (clean[storeId] ||= {})[ingId] = n;
    }
  }
  myPrices = clean;
  priceTables.clear();
  return clean;
}
export const myPrice = (ingId, storeId) => myPrices[storeId]?.[ingId];

// Hapag's own estimate for one pack at one store.
export function estimatePackPrice(ingId, storeId) {
  const ing = INGREDIENTS[ingId];
  return ing.price * (getStore(storeId).cats[ing.cat] ?? 1);
}

// The price of one pack at one store: the cook's own price if they gave one.
export function packPrice(ingId, storeId) {
  return myPrices[storeId]?.[ingId] ?? estimatePackPrice(ingId, storeId);
}

export function unitPrice(ingId, storeId) {
  return packPrice(ingId, storeId) / INGREDIENTS[ingId].pack;
}

// The stores this cook shops at: their main store, and maybe a second one.
export const shopStores = (s) => (s.store2 ? [s.store, s.store2] : [s.store]);
export const storesName = (s) => shopStores(s).map((id) => getStore(id).name).join(' and ');
export const storesShort = (s) => shopStores(s).map((id) => getStore(id).short).join(' and ');

// For each ingredient: which of the cook's stores sells it cheaper, and the
// pack price there. Worked out once per pair of stores.
const priceTables = new Map();
function priceTable(s) {
  const key = `${s.store}|${s.store2 || ''}`;
  let table = priceTables.get(key);
  if (!table) {
    table = new Map();
    for (const id of Object.keys(INGREDIENTS)) {
      let store = s.store;
      let pack = packPrice(id, s.store);
      if (s.store2) {
        const other = packPrice(id, s.store2);
        if (other < pack - 1e-9) { store = s.store2; pack = other; }
      }
      table.set(id, { store, pack });
    }
    priceTables.set(key, table);
  }
  return table;
}
export const buyAt = (ingId, s) => priceTable(s).get(ingId).store;
export const bestPackPrice = (ingId, s) => priceTable(s).get(ingId).pack;
export const bestUnitPrice = (ingId, s) => bestPackPrice(ingId, s) / INGREDIENTS[ingId].pack;

export function normalizeSettings(raw) {
  const s = { ...DEFAULT_SETTINGS, ...(raw || {}) };
  s.budget = clampNumber(s.budget, 0, 1000000, DEFAULT_SETTINGS.budget);
  s.people = Math.round(clampNumber(s.people, 1, 12, DEFAULT_SETTINGS.people));
  if (!STORES.some((x) => x.id === s.store)) s.store = DEFAULT_SETTINGS.store;
  if (!STORES.some((x) => x.id === s.store2) || s.store2 === s.store) s.store2 = '';
  s.fare = Math.round(clampNumber(s.fare, 0, 5000, DEFAULT_SETTINGS.fare));
  const order = MEALS.map((m) => m.id);
  s.meals = order.filter((m) => Array.isArray(s.meals) && s.meals.includes(m));
  if (!s.meals.length) s.meals = [...DEFAULT_SETTINGS.meals];
  s.avoid = Object.keys(AVOID).filter((k) => Array.isArray(s.avoid) && s.avoid.includes(k));
  s.filipinoOnly = !!s.filipinoOnly;
  s.includeRice = !!s.includeRice;
  s.havePantry = !!s.havePantry;
  return s;
}

function clampNumber(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function recipeAllowed(recipe, s) {
  if (s.filipinoOnly && recipe.cuisine !== 'filipino') return false;
  for (const key of s.avoid) {
    const banned = AVOID[key].ids;
    if (recipe.ingredients.some((x) => banned.includes(x.id))) return false;
  }
  return true;
}

// Ingredient lines for a recipe scaled to `servings`, plus steamed rice when
// the dish is eaten with rice and the household wants rice counted.
export function recipeLines(recipe, servings, includeRice) {
  const f = servings / BASE_SERVINGS;
  const lines = recipe.ingredients.map((x) => ({ ...x, qty: x.qty * f }));
  if (recipe.rice && includeRice) {
    lines.push({ id: 'rice', qty: RICE_PER_PERSON * servings, note: 'uncooked, steamed for serving', optional: false, servingRice: true });
  }
  return lines;
}

// What the ingredients a dish actually uses are worth (not whole packs).
export function recipeCost(recipe, servings, s) {
  let total = 0;
  for (const line of recipeLines(recipe, servings, s.includeRice)) {
    if (s.havePantry && INGREDIENTS[line.id].pantry) continue;
    total += line.qty * bestUnitPrice(line.id, s);
  }
  return { total, perServing: total / servings };
}

export function buildSlots(s) {
  const slots = [];
  DAYS.forEach((_, day) => {
    for (const meal of s.meals) slots.push({ day, meal, id: null });
  });
  return slots;
}

// Total quantity of every ingredient across the planned meals.
export function aggregate(ids, s) {
  const totals = new Map();
  for (const id of ids) {
    const recipe = RECIPE_BY_ID.get(id);
    if (!recipe) continue;
    for (const line of recipeLines(recipe, s.people, s.includeRice)) {
      totals.set(line.id, (totals.get(line.id) || 0) + line.qty);
    }
  }
  return totals;
}

const packsFor = (qty, pack) => Math.max(1, Math.ceil(qty / pack - 1e-9));

// The checkout total: whole packs of everything the week needs.
export function shoppingTotal(ids, s) {
  let total = 0;
  for (const [id, qty] of aggregate(ids, s)) {
    const ing = INGREDIENTS[id];
    if (s.havePantry && ing.pantry) continue;
    total += packsFor(qty, ing.pack) * bestPackPrice(id, s);
  }
  return total;
}

export function shoppingList(ids, s) {
  const items = [];
  for (const [id, qty] of aggregate(ids, s)) {
    const ing = INGREDIENTS[id];
    const packs = packsFor(qty, ing.pack);
    items.push({ id, qty, packs, buyQty: packs * ing.pack, cost: packs * bestPackPrice(id, s), store: buyAt(id, s), pantry: !!ing.pantry && s.havePantry });
  }
  const toBuy = items.filter((x) => !x.pantry);
  const total = toBuy.reduce((a, x) => a + x.cost, 0);
  const used = toBuy.reduce((a, x) => a + x.qty * bestUnitPrice(x.id, s), 0);
  return { items, total, used, leftover: Math.max(0, total - used) };
}

export function poolFor(meal, s) {
  return RECIPES.filter((r) => r.meals.includes(meal) && recipeAllowed(r, s));
}

// Builds a week under budget. Tries many random weeks that lean towards
// cheaper dishes when money is tight, keeps the most varied one that fits,
// and if none fit, swaps dishes for cheaper ones until it does (or can't).
// `keepIds` holds a recipe id for each slot the cook locked (or null); those
// dishes stay where they are.
export function generatePlan(rawSettings, rng = Math.random, keepIds = []) {
  const s = normalizeSettings(rawSettings);
  const slots = buildSlots(s);
  const keep = slots.map((slot, idx) => {
    const r = RECIPE_BY_ID.get(keepIds[idx]);
    return r && r.meals.includes(slot.meal) && recipeAllowed(r, s) ? r.id : null;
  });
  const pools = {};
  for (const meal of s.meals) {
    pools[meal] = poolFor(meal, s);
    if (!pools[meal].length) {
      return { ok: false, reason: 'empty-pool', meal, settings: s };
    }
  }

  const cost = new Map(RECIPES.map((r) => [r.id, recipeCost(r, s.people, s).total]));
  const target = Math.max(1, s.budget / slots.length);
  const attempts = 320;
  let best = null;
  const cheapest = []; // a few of the cheapest weeks seen, in case none fit

  for (let a = 0; a < attempts; a++) {
    const k = (a % 10) * 0.7; // 0 = any dish, higher = strongly prefer cheap dishes
    const ids = pickWeek(slots, pools, cost, target, k, rng, keep);
    const total = shoppingTotal(ids, s);
    if (cheapest.length < 3 || total < cheapest[cheapest.length - 1].total) {
      cheapest.push({ ids, total });
      cheapest.sort((x, y) => x.total - y.total);
      if (cheapest.length > 3) cheapest.pop();
    }
    if (total <= s.budget) {
      const score = scoreWeek(ids, total, s.budget, rng);
      if (!best || score > best.score) best = { ids, total, score };
    }
  }

  let ids;
  let total;
  if (best) {
    ({ ids, total } = best);
  } else {
    // Nothing fit: make each of the cheapest weeks as cheap as possible and keep the lowest.
    let pick = null;
    for (const c of cheapest) {
      const fixed = repairToBudget(c.ids, slots, pools, s, keep);
      if (!pick || fixed.total < pick.total) pick = fixed;
      if (pick.total <= s.budget) break;
    }
    ({ ids, total } = pick);
  }

  const result = slots.map((slot, idx) => (keep[idx] ? { ...slot, id: ids[idx], kept: true } : { ...slot, id: ids[idx] }));
  return { ok: true, slots: result, total, overBudget: total > s.budget + 1e-6, settings: s };
}

function pickWeek(slots, pools, cost, target, k, rng, keep) {
  const used = new Map();
  for (const id of keep) if (id) used.set(id, (used.get(id) || 0) + 1);
  const ids = [];
  let prevProtein = null;
  slots.forEach((slot, idx) => {
    if (keep[idx]) {
      ids.push(keep[idx]);
      prevProtein = RECIPE_BY_ID.get(keep[idx]).protein;
      return;
    }
    const pool = pools[slot.meal];
    // Dishes already on this day: earlier picks, plus kept dishes later in the day.
    const sameDay = new Set(slots.map((o, j) => (j !== idx && o.day === slot.day ? (j < idx ? ids[j] : keep[j]) : null)).filter(Boolean));
    const weights = pool.map((r) => {
      if (sameDay.has(r.id) && pool.length > 1) return 0;
      let w = Math.exp(-k * (cost.get(r.id) / target));
      const n = used.get(r.id) || 0;
      if (n) w *= Math.pow(0.03, n);
      if (r.protein === prevProtein) w *= 0.4;
      return w;
    });
    const chosen = weightedPick(pool, weights, rng);
    ids.push(chosen.id);
    used.set(chosen.id, (used.get(chosen.id) || 0) + 1);
    prevProtein = chosen.protein;
  });
  return ids;
}

function weightedPick(items, weights, rng) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) return items[Math.floor(rng() * items.length)];
  let t = rng() * sum;
  for (let n = 0; n < items.length; n++) {
    t -= weights[n];
    if (t <= 0) return items[n];
  }
  return items[items.length - 1];
}

function scoreWeek(ids, total, budget, rng) {
  const distinct = new Set(ids).size;
  const repeats = ids.length - distinct;
  const proteins = new Set(ids.map((id) => RECIPE_BY_ID.get(id).protein)).size;
  return (100 * distinct) / ids.length + 12 * proteins - 25 * repeats + 10 * Math.min(1, total / Math.max(1, budget)) + rng() * 6;
}

function repairToBudget(startIds, slots, pools, s, keep) {
  const ids = [...startIds];
  let total = shoppingTotal(ids, s);
  for (let guard = 0; guard < 80 && total > s.budget; guard++) {
    let bestMove = null;
    slots.forEach((slot, idx) => {
      if (keep[idx]) return;
      for (const r of pools[slot.meal]) {
        if (r.id === ids[idx]) continue;
        if (pools[slot.meal].length > 1 && slots.some((o, j) => j !== idx && o.day === slot.day && ids[j] === r.id)) continue;
        const trial = [...ids];
        trial[idx] = r.id;
        const t = shoppingTotal(trial, s);
        if (t < total - 0.01 && (!bestMove || t < bestMove.total)) bestMove = { idx, id: r.id, total: t };
      }
    });
    if (!bestMove) break;
    ids[bestMove.idx] = bestMove.id;
    total = bestMove.total;
  }
  return { ids, total };
}

// Every other dish that could take this slot, with its effect on the total.
// Swapping one dish only changes the ingredients of the old and new dish, so
// each option's total is the current total adjusted for those ingredients
// alone, instead of re-adding the whole week for every option.
export function swapOptions(slots, index, s) {
  const slot = slots[index];
  const ids = slots.map((x) => x.id);
  const week = aggregate(ids, s);
  const current = shoppingTotal(ids, s);
  const oldLines = recipeLines(getRecipe(slot.id), s.people, s.includeRice);
  const packCost = (id, qty) => (qty > 1e-9 ? packsFor(qty, INGREDIENTS[id].pack) * bestPackPrice(id, s) : 0);
  return poolFor(slot.meal, s)
    .filter((r) => r.id !== slot.id)
    .map((r) => {
      const change = new Map();
      for (const l of oldLines) change.set(l.id, (change.get(l.id) || 0) - l.qty);
      for (const l of recipeLines(r, s.people, s.includeRice)) change.set(l.id, (change.get(l.id) || 0) + l.qty);
      let total = current;
      for (const [id, dq] of change) {
        if (Math.abs(dq) < 1e-9 || (s.havePantry && INGREDIENTS[id].pantry)) continue;
        const before = week.get(id) || 0;
        total += packCost(id, before + dq) - packCost(id, before);
      }
      return { recipe: r, total, delta: total - current, sameDay: slots.some((o, j) => j !== index && o.day === slot.day && o.id === r.id) };
    })
    .sort((a, b) => a.delta - b.delta || a.recipe.name.localeCompare(b.recipe.name));
}

// "What can I cook?" matching. `have` is a Set of ingredient ids.
export function matchRecipes(have, assumeBasics) {
  const selected = new Set(have);
  const isHave = (id) => selected.has(id) || (assumeBasics && (INGREDIENTS[id].pantry || id === 'rice'));
  return RECIPES.map((r) => {
    const required = [...new Set(r.ingredients.filter((x) => !x.optional).map((x) => x.id))];
    const missing = required.filter((id) => !isHave(id));
    const usesSelected = required.filter((id) => selected.has(id)).length;
    return { recipe: r, missing, usesSelected, required: required.length };
  })
    .filter((m) => m.usesSelected > 0)
    .sort((a, b) => a.missing.length - b.missing.length || b.usesSelected - a.usesSelected || a.recipe.name.localeCompare(b.recipe.name));
}

// Cost of buying what a 4-serving recipe is missing, in whole packs, at the cook's stores.
export function missingCost(recipe, missing, s) {
  const want = new Set(missing);
  let total = 0;
  for (const line of recipe.ingredients) {
    if (!want.has(line.id)) continue;
    total += packsFor(line.qty, INGREDIENTS[line.id].pack) * bestPackPrice(line.id, s);
  }
  return total;
}

/* ---------- Tipid: ways to spend less ---------- */

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const PERISHABLE = new Set(['meat', 'seafood', 'produce', 'eggs', 'bakery']);

// Whole packs to buy for these dishes (pantry basics left out if the cook has them).
function packsToBuy(ids, s) {
  const out = [];
  for (const [id, qty] of aggregate(ids, s)) {
    const ing = INGREDIENTS[id];
    if (s.havePantry && ing.pantry) continue;
    out.push({ id, cat: ing.cat, packs: packsFor(qty, ing.pack) });
  }
  return out;
}

// What this exact list costs at every store, the cheapest pair of stores
// (each item bought where it's cheaper), and the cheapest store per section.
export function compareStores(ids, s) {
  const items = packsToBuy(ids, s);
  const costs = new Map(STORES.map((st) => [st.id, items.map((x) => x.packs * packPrice(x.id, st.id))]));
  const single = STORES.map((st) => ({ id: st.id, total: sum(costs.get(st.id)) })).sort((a, b) => a.total - b.total);

  let pair = null;
  for (let i = 0; i < STORES.length; i++) {
    for (let j = i + 1; j < STORES.length; j++) {
      const a = costs.get(STORES[i].id);
      const b = costs.get(STORES[j].id);
      const total = sum(a.map((x, k) => Math.min(x, b[k])));
      if (!pair || total < pair.total - 1e-9) pair = { stores: [STORES[i].id, STORES[j].id], total };
    }
  }
  if (pair) {
    if (pair.stores[1] === s.store) pair.stores.reverse(); // keep the cook's own store first
    const split = { ...s, store: pair.stores[0], store2: pair.stores[1] };
    pair.parts = pair.stores.map((storeId) => {
      const mine = items.filter((x) => buyAt(x.id, split) === storeId);
      return { id: storeId, count: mine.length, total: sum(mine.map((x) => x.packs * packPrice(x.id, storeId))), cats: CATEGORIES.map((c) => c.id).filter((c) => mine.some((x) => x.cat === c)) };
    });
  }

  const sections = CATEGORIES.map((cat) => {
    const mine = items.filter((x) => x.cat === cat.id);
    if (!mine.length) return null;
    const at = STORES.map((st) => ({ id: st.id, total: sum(mine.map((x) => x.packs * packPrice(x.id, st.id))) })).sort((a, b) => a.total - b.total);
    return { cat: cat.id, count: mine.length, best: at[0], current: sum(mine.map((x) => x.packs * bestPackPrice(x.id, s))) };
  }).filter(Boolean);

  return { current: sum(items.map((x) => x.packs * bestPackPrice(x.id, s))), single, pair, sections };
}

const sameStores = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

// A change of store has to save at least this much to be worth suggesting.
export const WORTH_IT = 30;

// Where to shop for the least money, counting the fare for a second stop.
// `best.stores` is one store or two; `saves` is against how the cook shops now.
export function storeAdvice(ids, s) {
  const cmp = compareStores(ids, s);
  const mine = shopStores(s);
  const nowCost = cmp.current + (s.store2 ? s.fare : 0);
  const options = [{ stores: mine, total: cmp.current, cost: nowCost }];
  const cheapest = cmp.single[0];
  options.push({ stores: [cheapest.id], total: cheapest.total, cost: cheapest.total });
  const pairUseful = cmp.pair && cmp.pair.parts.every((p) => p.count > 0);
  if (pairUseful) options.push({ stores: cmp.pair.stores, total: cmp.pair.total, cost: cmp.pair.total + s.fare, parts: cmp.pair.parts });
  // Stay put unless another way of shopping saves a worthwhile amount.
  let best = options[0];
  for (const o of options.slice(1)) {
    if (o.cost <= nowCost - WORTH_IT && o.cost < best.cost - 1) best = o;
  }
  const change = !sameStores(best.stores, mine);
  return {
    ...cmp,
    fare: s.fare,
    best,
    change,
    saves: change ? nowCost - best.cost : 0,
    // What a second stop would save before the fare, for explaining why it isn't worth it.
    pairGain: pairUseful ? cheapest.total - cmp.pair.total : 0,
  };
}

// The cheapest swap for each unlocked meal, biggest savings first, one
// suggestion per new dish. Only dishes not already in the week are suggested,
// so the menu stays varied and two tips never just trade dishes between days.
export function cheaperSwaps(slots, s, limit = 4) {
  const inWeek = new Set(slots.map((x) => x.id));
  const picks = [];
  slots.forEach((slot, index) => {
    if (slot.kept) return;
    const o = swapOptions(slots, index, s).find((x) => !x.sameDay && x.delta < -10 && !inWeek.has(x.recipe.id));
    if (o) picks.push({ index, from: slot.id, to: o.recipe.id, saves: -o.delta });
  });
  picks.sort((a, b) => b.saves - a.saves);
  const out = [];
  const taken = new Set();
  for (const p of picks) {
    if (taken.has(p.to)) continue;
    taken.add(p.to);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

// Fresh food that will be left in the pack after the week, most valuable first.
export function leftovers(ids, s, limit = 4) {
  return shoppingList(ids, s).items
    .filter((x) => !x.pantry && PERISHABLE.has(INGREDIENTS[x.id].cat))
    .map((x) => ({ id: x.id, qty: x.buyQty - x.qty, value: (x.buyQty - x.qty) * bestUnitPrice(x.id, s) }))
    .filter((x) => x.value >= 10)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

// What the week would cost after the store advice and the suggested swaps.
// `cost` adds the fare for a second stop, so it compares with what the cook
// pays now (their list plus their own fare, if they already go to two places).
export function tipidTotal(slots, s, advice, swaps) {
  const ids = slots.map((x) => x.id);
  for (const sw of swaps) ids[sw.index] = sw.to;
  const [store, store2 = ''] = advice.best.stores;
  const next = { ...s, store, store2 };
  const list = shoppingTotal(ids, next);
  const fare = store2 ? s.fare : 0;
  return { list, fare, cost: list + fare, settings: next };
}
