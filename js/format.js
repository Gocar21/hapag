// Shared formatting for amounts, money and shopping quantities.
import { INGREDIENTS, MEALS } from './data.js';

const pesoFormat = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
export const money = (n) => pesoFormat.format(Math.round(n)).replace('PHP', '₱').replace(/\s/g, '');
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const mealName = (id) => MEALS.find((m) => m.id === id)?.name || id;
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const GLYPHS =[[0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];

export function fraction(x, allowed) {
  let whole = Math.floor(x + 1e-9);
  const rem = x - whole;
  let best = 0;
  let bestDiff = Infinity;
  for (const f of [...allowed, 1]) {
    const d = Math.abs(rem - f);
    if (d < bestDiff - 1e-9) { bestDiff = d; best = f; }
  }
  if (best === 1) { whole += 1; best = 0; }
  const glyph = GLYPHS.find(([v]) => Math.abs(v - best) < 1e-6)?.[1] || '';
  if (!whole && !glyph) return '';
  return `${whole || ''}${glyph}`;
}

export function trimNumber(n, digits) {
  return Number(n.toFixed(digits)).toString();
}

export function fmtWeight(g) {
  if (g >= 1000) return `${trimNumber(g / 1000, 2)} kg`;
  if (g >= 100) return `${Math.round(g / 5) * 5} g`;
  if (g >= 10) return `${Math.round(g)} g`;
  return `${trimNumber(g, 1)} g`;
}

export function fmtVolume(ml) {
  if (ml >= 1000) return `${trimNumber(ml / 1000, 2)} L`;
  return `${Math.round(ml)} ml`;
}

// Teaspoons into the friendliest kitchen measure.
export function spoons(tsp) {
  if (tsp < 0.1) return 'a pinch';
  // Eighths only below one teaspoon; above that, quarters read better.
  if (tsp < 2.75) return `${fraction(tsp, tsp < 0.875 ? [0, 0.125, 0.25, 0.5, 0.75] : [0, 0.25, 0.5, 0.75]) || '⅛'} tsp`;
  const tbsp = tsp / 3;
  if (tbsp < 3.75) return `${fraction(tbsp, [0, 0.5])} tbsp`;
  const cups = tbsp / 16;
  const c = fraction(cups, [0, 0.25, 1 / 3, 0.5, 2 / 3, 0.75]);
  return `${c} ${cups > 1.1 ? 'cups' : 'cup'}`;
}

// Returns { main, extra } for showing a recipe amount.
export function kitchenAmount(id, qty) {
  const ing = INGREDIENTS[id];
  const m = ing.measure || {};
  if (ing.unit === 'ml') {
    const main = spoons(qty / 4.93);
    return { main, extra: qty >= 60 ? fmtVolume(qty) : '' };
  }
  if (ing.unit === 'g') {
    if (m.tsp) return { main: spoons(qty / m.tsp), extra: qty >= 20 ? fmtWeight(qty) : '' };
    if (m.cup) {
      const cups = qty / m.cup;
      if (cups < 0.25) return { main: spoons(qty / (m.cup / 48)), extra: fmtWeight(qty) };
      return { main: `${fraction(cups, [0, 0.25, 1 / 3, 0.5, 2 / 3, 0.75])} ${cups > 1.1 ? 'cups' : 'cup'}`, extra: fmtWeight(qty) };
    }
    if (m.count) {
      const n = qty / m.count;
      const f = fraction(n, [0, 0.25, 0.5, 0.75]);
      return { main: fmtWeight(qty), extra: f ? `about ${f} ${n > 1.1 ? m.many : m.one}` : '' };
    }
    return { main: fmtWeight(qty), extra: '' };
  }
  const f = fraction(qty, [0, 0.25, 0.5, 0.75]) || '¼';
  const many = qty > 1.1;
  if (ing.unit === 'bundle') return { main: `${f} ${many ? 'bundles' : 'bundle'}`, extra: '' };
  return { main: `${f} ${many ? 'pcs' : 'pc'}`, extra: '' };
}

// Pack sizes are printed exactly as sold (156 g, not 155 g).
export function packLabel(ing) {
  if (ing.unit === 'g') return ing.pack >= 1000 ? `${trimNumber(ing.pack / 1000, 2)} kg` : `${ing.pack} g`;
  if (ing.unit === 'ml') return ing.pack >= 1000 ? `${trimNumber(ing.pack / 1000, 2)} L` : `${ing.pack} ml`;
  return ing.unit === 'bundle' ? plural(ing.pack, 'bundle', 'bundles') : plural(ing.pack, 'pc', 'pcs');
}

// The unit people see on price tags: per kilo for meat, fish and vegetables
// sold by weight, per piece or bundle for loose items, per pack otherwise.
// `perPack` is how many of that unit one pack holds (0.25 for a 250 g step).
export function priceUnit(id) {
  const ing = INGREDIENTS[id];
  if (ing.byWeight || (ing.unit === 'g' && ing.pack % 1000 === 0)) return { label: 'per kg', perPack: ing.pack / 1000 };
  if (ing.unit === 'pc' && ing.cat === 'eggs') return { label: 'per piece', perPack: ing.pack }; // eggs are priced each
  if (ing.pack === 1) return { label: ing.unit === 'bundle' ? 'per bundle' : 'per piece', perPack: 1 };
  if (ing.unit === 'g' || ing.unit === 'ml') return { label: `per ${packLabel(ing)} pack`, perPack: 1 };
  return { label: `per pack of ${ing.pack}`, perPack: 1 };
}

// What to put in the basket for a shopping-list line.
export function buyText(item) {
  const ing = INGREDIENTS[item.id];
  if (ing.byWeight) return fmtWeight(item.buyQty);
  if (ing.pack === 1) {
    return ing.unit === 'bundle' ? plural(item.packs, 'bundle', 'bundles') : plural(item.packs, 'pc', 'pcs');
  }
  return `${item.packs} × ${packLabel(ing)}`;
}

export function needText(item) {
  const ing = INGREDIENTS[item.id];
  if (ing.byWeight || ing.pack === 1) return '';
  if (item.buyQty - item.qty < ing.pack * 0.02) return '';
  const a = kitchenAmount(item.id, item.qty);
  return `uses ${ing.unit === 'g' || ing.unit === 'ml' ? (a.extra || a.main) : a.main}`;
}

export const shortName = (id) => INGREDIENTS[id].name.split(',')[0];

// Name and note for one line of a recipe's ingredient list.
export function ingredientLabel(line) {
  const ing = INGREDIENTS[line.id];
  if (line.servingRice) return { name: 'Rice', note: 'uncooked, steamed for serving' };
  const name = ing.single && line.qty <= 1 + 1e-9 ? ing.single : ing.name;
  const note = [line.note, line.optional ? 'optional' : ''].filter(Boolean).join(', ');
  return { name, note };
}
