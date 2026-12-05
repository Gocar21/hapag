import { INGREDIENTS, RECIPES, STORES, MEALS, PROTEINS, CATEGORIES } from './data.js';
import { PHOTOS } from './photos.js';
import * as P from './planner.js';
import { money, esc, mealName, plural, kitchenAmount, buyText, needText, shortName, ingredientLabel, priceUnit } from './format.js';
import { getSession, clearSession, dataKey, initials } from './auth.js';

/* ---------- Session ---------- */

const session = getSession();
if (!session) {
  clearSession();
  location.replace('/login');
  throw new Error('Not signed in');
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICONS = {
  clock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  swap: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/></svg>',
  signout: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  user: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  lock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  unlock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1.3"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7"/></svg>',
};

/* ---------- Saved state ---------- */

const STORAGE_KEY = dataKey(session);
function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      settings: state.settings,
      slots: state.slots,
      checked: [...state.checked],
      have: [...state.have],
      assumeBasics: state.assumeBasics,
      hideDone: state.hideDone,
      welcomed: state.welcomed,
      myPrices: state.myPrices,
    }));
  } catch { /* storage full or blocked: the page still works */ }
}

const saved = loadSaved();
const state = {
  settings: P.normalizeSettings(saved.settings),
  slots: null,
  checked: new Set(Array.isArray(saved.checked) ? saved.checked : []),
  have: new Set((Array.isArray(saved.have) ? saved.have : []).filter((id) => INGREDIENTS[id])),
  assumeBasics: saved.assumeBasics !== false,
  hideDone: saved.hideDone === true,
  welcomed: saved.welcomed === true,
  // The cook's own prices, per pack, by store. Set in the planner before any plan is made.
  myPrices: P.setMyPrices(saved.myPrices),
  priceView: { store: null, scope: 'week', q: '' },
  animate: false,
  filter: { q: '', cuisine: 'all', meal: '', protein: '', sort: 'cost' },
  stepsDone: new Map(), // recipe id -> Set of finished step numbers, for this visit only
};

function restoreSlots(raw, s) {
  if (!Array.isArray(raw)) return null;
  const expected = P.buildSlots(s);
  if (raw.length !== expected.length) return null;
  for (let n = 0; n < expected.length; n++) {
    const x = raw[n];
    const r = x && P.getRecipe(x.id);
    if (!r || x.day !== expected[n].day || x.meal !== expected[n].meal || !r.meals.includes(x.meal) || !P.recipeAllowed(r, s)) return null;
  }
  return expected.map((e, n) => (raw[n].kept ? { ...e, id: raw[n].id, kept: true } : { ...e, id: raw[n].id }));
}

// Locked dishes carried into a new plan, matched by day and meal so they
// survive changes like adding breakfast.
function keptFor(s) {
  if (!state.slots) return [];
  const kept = new Map(state.slots.filter((x) => x.kept).map((x) => [`${x.day}:${x.meal}`, x.id]));
  return P.buildSlots(s).map((slot) => kept.get(`${slot.day}:${slot.meal}`) || null);
}

const keptCount = () => (state.slots ? state.slots.filter((x) => x.kept).length : 0);

// Monday = 0 … Sunday = 6, matching P.DAYS.
const todayIndex = () => (new Date().getDay() + 6) % 7;

/* ---------- Photos ---------- */

function credit(id) {
  const p = PHOTOS[id];
  if (!p) return '';
  const lic = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license);
  return `Photo: <a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.artist)}</a>, ${lic}`;
}

const plateImg = (id, size = 64, order = null) => `<span class="plate"${order === null ? '' : ` style="--i:${order}"`}><img src="img/dishes/sq/${esc(id)}.jpg" alt="" width="${size}" height="${size}" loading="lazy" decoding="async"></span>`;

/* ---------- Account ---------- */

function avatarHtml() {
  if (session.type === 'google') {
    const fallback = `<span aria-hidden="true">${esc(initials(session.name))}</span>`;
    return session.picture
      ? `<span class="avatar"><img src="${esc(session.picture)}" alt="" referrerpolicy="no-referrer" data-fallback="${esc(initials(session.name))}"></span>`
      : `<span class="avatar">${fallback}</span>`;
  }
  return `<span class="avatar">${ICONS.user}</span>`;
}

function renderAccount() {
  const box = $('#sb-user');
  if (session.type === 'google') {
    box.innerHTML = `${avatarHtml()}
      <span class="sb-user-text"><span class="sb-user-name">${esc(session.name)}</span><span class="sb-user-sub">${esc(session.email)}</span></span>
      <button type="button" class="sb-signout" id="sign-out" aria-label="Sign out" title="Sign out">${ICONS.signout}</button>`;
  } else {
    box.innerHTML = `${avatarHtml()}
      <span class="sb-user-text"><span class="sb-user-name">Guest</span><span class="sb-user-sub"><a href="/login?switch=1">Sign in with Google</a></span></span>
      <button type="button" class="sb-signout" id="sign-out" aria-label="Leave guest mode" title="Leave guest mode">${ICONS.signout}</button>`;
  }
  $('#topbar-avatar').innerHTML = avatarHtml();
  $$('.avatar img').forEach((img) => img.addEventListener('error', () => {
    const span = document.createElement('span');
    span.textContent = img.dataset.fallback || '?';
    img.replaceWith(span);
  }, { once: true }));
  $('#sign-out').addEventListener('click', () => {
    clearSession();
    location.replace('/login');
  });
}

function greeting() {
  const h = new Date().getHours();
  const part = h >= 4 && h < 12 ? 'Magandang umaga' : h >= 12 && h < 13 ? 'Magandang tanghali' : h >= 13 && h < 18 ? 'Magandang hapon' : 'Magandang gabi';
  const name = session.type === 'google' ? (session.givenName || String(session.name).split(' ')[0]) : '';
  return name ? `${part}, ${name}` : part;
}

/* ---------- Sidebar and pages ---------- */

const ROUTES = { overview: 'Home', plan: 'Meal plan', list: 'Shopping list', tipid: 'Tipid tips', prices: 'My prices', cook: 'What can I cook?', recipes: 'Recipes' };
const shell = $('#shell');
const root = document.documentElement;
const indicator = $('.sb-indicator');
const mobileQuery = window.matchMedia('(max-width: 960px)');
const touchQuery = window.matchMedia('(pointer: coarse)');
let pendingFocus = null; // where to put focus after the next page change

function currentRoute() {
  const r = location.hash.replace(/^#\/?/, '');
  return ROUTES[r] ? r : 'overview';
}

function moveIndicator(animate = true) {
  const active = $('.sb-nav a.is-active');
  if (!active) { indicator.style.opacity = '0'; return; }
  indicator.classList.toggle('no-anim', !animate);
  indicator.style.transform = `translateY(${active.offsetTop}px)`;
  indicator.style.height = `${active.offsetHeight}px`;
  indicator.style.opacity = '1';
  if (!animate) requestAnimationFrame(() => indicator.classList.remove('no-anim'));
}

function showRoute({ initial = false } = {}) {
  const route = currentRoute();
  $$('.view').forEach((v) => { v.hidden = v.dataset.view !== route; });
  $$('.sb-nav a, .tabbar a').forEach((a) => {
    const on = a.dataset.route === route;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  moveIndicator(!initial);
  document.title = route === 'overview' ? 'Hapag: weekly meal planner in pesos' : `${ROUTES[route]}: Hapag`;
  closeDrawer();
  // The price list is drawn when you open it, never while you're typing in it.
  if (route === 'prices') renderPrices();
  if (route === 'overview') scrollWeekToToday();
  if (!initial) {
    window.scrollTo(0, 0);
    focusAfterRoute(route);
  }
}

function focusAfterRoute(route) {
  const want = pendingFocus;
  pendingFocus = null;
  if (want === 'budget' && route === 'plan') {
    const panel = $('.settings-panel');
    if (touchQuery.matches) {
      // Don't pop up the keyboard; bring the budget into view instead.
      panel.scrollIntoView({ block: 'start' });
      $('#settings-title').focus({ preventScroll: true });
    } else {
      budgetInput.focus({ preventScroll: true });
      budgetInput.select();
      panel.scrollIntoView({ block: 'nearest' });
    }
    return;
  }
  $(`.view[data-view="${route}"] h1`)?.focus({ preventScroll: true });
}

function setCollapsed(collapsed) {
  root.classList.toggle('sb-collapsed', collapsed);
  const btn = $('#sb-collapse');
  btn.setAttribute('aria-expanded', String(!collapsed));
  btn.setAttribute('aria-label', collapsed ? 'Expand menu' : 'Collapse menu');
  btn.querySelector('.sb-label').textContent = collapsed ? 'Expand menu' : 'Collapse menu';
  // Labels are hidden when collapsed, so give each item a tooltip.
  $$('.sidebar [data-label]').forEach((el) => {
    if (collapsed) el.setAttribute('title', el.dataset.label); else el.removeAttribute('title');
  });
  try { localStorage.setItem('hapag:sidebar', collapsed ? 'collapsed' : 'open'); } catch { /* ignore */ }
}

// On phones the menu slides over the page; while it's open the page behind is
// out of reach for taps, the keyboard and screen readers.
function openDrawer() {
  shell.classList.add('is-open');
  $('#sb-scrim').hidden = false;
  $('#menu-btn').setAttribute('aria-expanded', 'true');
  $('.main-col').inert = true;
  $('.sb-nav a.is-active')?.focus();
}

function closeDrawer() {
  if (!shell.classList.contains('is-open')) return;
  shell.classList.remove('is-open');
  $('#sb-scrim').hidden = true;
  $('#menu-btn').setAttribute('aria-expanded', 'false');
  $('.main-col').inert = false;
}

function bindShell() {
  window.addEventListener('hashchange', () => showRoute());
  $('#sb-collapse').addEventListener('click', () => setCollapsed(!root.classList.contains('sb-collapsed')));
  $('#menu-btn').addEventListener('click', () => (shell.classList.contains('is-open') ? closeDrawer() : openDrawer()));
  $('#sb-scrim').addEventListener('click', () => { closeDrawer(); $('#menu-btn').focus(); });
  $('#sb-close').addEventListener('click', () => { closeDrawer(); $('#menu-btn').focus(); });
  document.addEventListener('keydown', (e) => {
    // A dialog opened from the menu closes first; the menu stays open behind it.
    if (e.key === 'Escape' && shell.classList.contains('is-open') && !$('dialog[open]')) { closeDrawer(); $('#menu-btn').focus(); }
  });
  mobileQuery.addEventListener('change', () => { closeDrawer(); moveIndicator(false); });
  window.addEventListener('resize', () => moveIndicator(false));
  setCollapsed(root.classList.contains('sb-collapsed') && !mobileQuery.matches);
}

/* ---------- Planner form ---------- */

const form = $('#planner-form');
const budgetInput = $('#budget');
const budgetRange = $('#budget-range');
const peopleInput = $('#people');
const storeSelect = $('#store');
const store2Select = $('#store2');

function buildForm() {
  storeSelect.innerHTML = STORES.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  fillStore2Options(state.settings.store);
  $('#meal-chips').innerHTML = MEALS.map((m) => `<label class="chip"><input type="checkbox" name="meal" value="${m.id}"><span>${m.name}</span></label>`).join('');
  const prefs = [['filipino', 'Filipino dishes only'], ...Object.entries(P.AVOID).map(([k, v]) => [k, v.label])];
  $('#pref-chips').innerHTML = prefs.map(([k, label]) => `<label class="chip"><input type="checkbox" name="pref" value="${k}"><span>${esc(label)}</span></label>`).join('');
  $('#recipe-protein').innerHTML = `<option value="">Any main ingredient</option>${Object.entries(PROTEINS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}`;
}

function fillForm() {
  const s = state.settings;
  budgetInput.value = Math.round(s.budget);
  budgetRange.value = Math.min(Number(budgetRange.max), Math.max(Number(budgetRange.min), s.budget));
  peopleInput.value = s.people;
  storeSelect.value = s.store;
  fillStore2Options(s.store);
  store2Select.value = s.store2;
  $('#fare').value = s.fare;
  fillMeals(s.meals);
  $$('input[name="pref"]').forEach((el) => { el.checked = el.value === 'filipino' ? s.filipinoOnly : s.avoid.includes(el.value); });
  $('#include-rice').checked = s.includeRice;
  $('#have-pantry').checked = s.havePantry;
}

function fillMeals(meals) {
  $$('input[name="meal"]').forEach((el) => { el.checked = meals.includes(el.value); });
}

// The second store can be any store except the main one.
function fillStore2Options(main) {
  store2Select.innerHTML = `<option value="">No second store</option>${STORES.filter((x) => x.id !== main).map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}`;
}

// A number box that's empty or holds something that isn't a number (some
// browsers let you type "3,500") keeps its last good value instead of becoming 0.
function numberFrom(input, fallback, message) {
  const raw = input.value.trim();
  if (raw !== '' && !input.validity.badInput && Number.isFinite(Number(raw))) return Number(raw);
  toast(message);
  return fallback;
}

function readForm() {
  const prev = state.settings;
  const prefs = $$('input[name="pref"]:checked').map((el) => el.value);
  return P.normalizeSettings({
    budget: numberFrom(budgetInput, prev.budget, 'Type your budget in pesos, like 3500.'),
    people: numberFrom(peopleInput, prev.people, 'Type how many people are eating, like 4.'),
    store: storeSelect.value,
    store2: store2Select.value,
    fare: numberFrom($('#fare'), prev.fare, 'Type the fare in pesos, like 40. Use 0 if you walk.'),
    meals: $$('input[name="meal"]:checked').map((el) => el.value),
    filipinoOnly: prefs.includes('filipino'),
    avoid: prefs.filter((p) => p !== 'filipino'),
    includeRice: $('#include-rice').checked,
    havePantry: $('#have-pantry').checked,
  });
}

const PLAN_KEYS = ['budget', 'people', 'meals', 'filipinoOnly', 'avoid'];

function applySettings({ forceNew = false } = {}) {
  const prev = state.settings;
  if (!$$('input[name="meal"]:checked').length) {
    fillMeals(prev.meals);
    toast('Pick at least one meal to plan.');
  }
  const next = readForm();
  state.settings = next;
  fillForm();
  // Nothing changed (say, a box was left after Enter already applied it):
  // don't redraw, or a button being clicked at that moment would be replaced.
  if (!forceNew && state.slots && JSON.stringify(prev) === JSON.stringify(next)) return;
  const structural = forceNew || PLAN_KEYS.some((k) => JSON.stringify(prev[k]) !== JSON.stringify(next[k]));
  if (structural || !state.slots) {
    newPlan();
  } else {
    renderAll();
    save();
  }
}

function newPlan() {
  const result = P.generatePlan(state.settings, Math.random, keptFor(state.settings));
  if (!result.ok) {
    state.slots = null;
    renderPlanError(result);
    save();
    return;
  }
  state.slots = result.slots;
  state.checked = new Set();
  state.animate = true;
  renderAll();
  save();
}

function bindForm() {
  budgetRange.addEventListener('input', () => { budgetInput.value = budgetRange.value; });
  budgetRange.addEventListener('change', () => applySettings());
  budgetInput.addEventListener('change', () => applySettings());
  peopleInput.addEventListener('change', () => applySettings());
  storeSelect.addEventListener('change', () => applySettings());
  store2Select.addEventListener('change', () => applySettings());
  $('#fare').addEventListener('change', () => applySettings());
  $('#fare').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applySettings(); } });
  $$('[data-people-step]').forEach((btn) => btn.addEventListener('click', () => {
    const n = Number(peopleInput.value) + Number(btn.dataset.peopleStep);
    peopleInput.value = Math.min(12, Math.max(1, n || 1));
    applySettings();
  }));
  form.addEventListener('change', (e) => {
    if (e.target.matches('input[name="meal"], input[name="pref"], #include-rice, #have-pantry')) applySettings();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    applySettings({ forceNew: true });
    if (!state.slots) return; // no plan possible: the alert on the page says why
    toast('New week planned');
    if (mobileQuery.matches) $('#week').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('#budget, #people')) {
      e.preventDefault();
      e.target.blur();
      applySettings();
    }
  });
}

/* ---------- Rendering the plan everywhere ---------- */

function snapshot() {
  const s = state.settings;
  const ids = state.slots.map((x) => x.id);
  const list = P.shoppingList(ids, s);
  const toBuy = list.items.filter((x) => !x.pantry);
  // Forget ticks for items no longer on the list.
  const present = new Set(toBuy.map((x) => x.id));
  state.checked = new Set([...state.checked].filter((id) => present.has(id)));
  return {
    s,
    ids,
    list,
    toBuy,
    total: list.total,
    over: list.total > s.budget + 0.5,
    where: P.storesName(s),
    whereShort: P.storesShort(s),
    mealsLabel: s.meals.map((m) => mealName(m).toLowerCase()).join(s.meals.length === 2 ? ' and ' : ', '),
    mealCount: state.slots.length,
    distinct: new Set(ids).size,
  };
}

function renderAll() {
  if (!state.slots) return;
  const snap = snapshot();
  // Ways to spend less, worked out once for Home, the list and Tipid tips.
  snap.advice = P.storeAdvice(snap.ids, snap.s);
  snap.swaps = P.cheaperSwaps(state.slots, snap.s);
  snap.left = P.leftovers(snap.ids, snap.s);
  renderAlerts(snap);
  renderOverview(snap);
  renderSummary(snap);
  renderWeek();
  renderList(snap);
  renderProgress(snap);
  renderTipid(snap);
  renderRecipes();
  renderCook();
}

function renderPlanError(result) {
  const meal = mealName(result.meal).toLowerCase();
  $$('[data-plan-alert]').forEach((alert) => {
    alert.className = 'alert alert-over';
    alert.textContent = `No dishes match your preferences for ${meal}. Turn off a preference or choose different meals.`;
    alert.hidden = false;
  });
  $('#week').innerHTML = '';
  $('#list-body').innerHTML = '';
  $('#ov-today').innerHTML = '';
  $('#ov-week').innerHTML = '';
  $('#ov-spend').innerHTML = '';
  $$('[data-progress]').forEach((el) => { el.innerHTML = ''; });
  ['#list-total', '#sum-total', '#st-total'].forEach((sel) => { $(sel).textContent = money(0); });
  $('#sb-badge').hidden = true;
  $('#tab-badge').hidden = true;
  $('#list-alldone').hidden = true;
  renderTipidEmpty();
}

function renderAlerts(snap) {
  const { s, total, over, distinct, mealCount } = snap;
  $$('[data-plan-alert]').forEach((alert) => {
    if (over) {
      alert.className = 'alert alert-over';
      alert.textContent = keptCount()
        ? `This week costs ${money(total - s.budget)} more than your budget. It’s the cheapest week Hapag can make with these settings and the dishes you locked. Try unlocking a dish, a higher budget, or fewer meals a day.`
        : `This week costs ${money(total - s.budget)} more than your budget. It’s the cheapest week Hapag can make with these settings. Try a higher budget, fewer meals a day, or fewer preferences.`;
      alert.hidden = false;
    } else if (distinct < mealCount) {
      alert.className = 'alert alert-info';
      alert.textContent = 'Some dishes appear more than once this week. Use Swap or Shuffle dishes for more variety. If the budget is tight, a higher budget or fewer preferences also helps.';
      alert.hidden = false;
    } else {
      alert.hidden = true;
    }
  });
}

function renderOverview(snap) {
  const { s, total, over, mealCount, distinct, toBuy } = snap;
  $('#ov-title').textContent = greeting();
  $('#ov-sub').textContent = `Here’s your week: ${plural(s.people, 'person', 'people')}, ${snap.mealsLabel}, prices at ${snap.where}.`;

  // Stat tiles
  $('#st-budget').textContent = money(s.budget);
  $('#st-budget-sub').textContent = `${plural(s.people, 'person', 'people')}, ${mealCount} meals`;
  $('#st-total').textContent = money(total);
  $('#st-total-sub').textContent = `at ${snap.whereShort}`;
  const left = s.budget - total;
  $('#st-left-label').textContent = over ? 'Over budget' : 'Left in budget';
  $('#st-left').textContent = money(Math.abs(left));
  $('#st-left').closest('.stat').classList.toggle('is-over', over);
  const pct = s.budget > 0 ? Math.min(100, (total / s.budget) * 100) : 100;
  const m = $('#st-meter');
  m.classList.toggle('is-over', over);
  m.setAttribute('aria-label', over ? `Over budget by ${money(-left)}` : `${Math.round(pct)} percent of budget used`);
  m.firstElementChild.style.width = `${pct}%`;
  $('#st-daily').textContent = money(total / s.people / 7);
  $('#st-daily-sub').textContent = `${distinct} different dishes`;

  // Today
  const t = todayIndex();
  $('#today-title').textContent = `Today, ${P.DAYS[t]}`;
  const todays = state.slots.map((slot, idx) => ({ slot, idx })).filter((x) => x.slot.day === t);
  $('#ov-today').innerHTML = todays.length
    ? todays.map(({ slot, idx }) => slotHtml(slot, idx, null)).join('')
    : '<li class="today-empty">Nothing planned for today.</li>';
  const todayCost = todays.reduce((a, { slot }) => a + P.recipeCost(P.getRecipe(slot.id), s.people, s).total, 0);
  $('#ov-today-note').textContent = todays.length
    ? `Today’s meals use about ${money(todayCost)} worth of ingredients for ${plural(s.people, 'person', 'people')}.`
    : '';

  // Spending by section: one series, so no legend; values are written out.
  const bySection = CATEGORIES.map((cat) => {
    const items = toBuy.filter((x) => INGREDIENTS[x.id].cat === cat.id);
    return { name: cat.name, short: cat.short, total: items.reduce((a, x) => a + x.cost, 0), count: items.length };
  }).filter((x) => x.count).sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...bySection.map((x) => x.total));
  $('#ov-spend').innerHTML = bySection.map((x) => {
    const share = total > 0 ? Math.round((x.total / total) * 100) : 0;
    const tip = `${x.name}: ${money(x.total)}, ${share}% of the total, ${plural(x.count, 'item', 'items')}`;
    return `<div class="bar-row" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(tip)}">
      <span class="bar-name">${esc(x.short)}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${((x.total / max) * 100).toFixed(1)}%"></span></span>
      <span class="bar-value num">${money(x.total)}</span>
    </div>`;
  }).join('');

  // This week, compact
  $('#ov-week').innerHTML = P.DAYS.map((day, d) => {
    const meals = state.slots.filter((slot) => slot.day === d).map((slot) => {
      const r = P.getRecipe(slot.id);
      return `<div class="mini-meal">${plateImg(r.id, 40)}<button type="button" class="link-btn" data-open="${r.id}"><span class="visually-hidden">${mealName(slot.meal)}: </span>${esc(r.name)}</button></div>`;
    }).join('');
    return `<li class="mini-day"${d === t ? ' aria-current="date"' : ''}><h3>${day.slice(0, 3)}<span class="visually-hidden">${day.slice(3)}</span></h3>${meals}</li>`;
  }).join('');
  scrollWeekToToday();
}

// On phones the week is a sideways strip: start it at today.
function scrollWeekToToday() {
  const strip = $('#ov-week');
  const today = $('[aria-current="date"]', strip);
  if (!today || strip.scrollWidth <= strip.clientWidth + 1) return;
  strip.scrollLeft += today.getBoundingClientRect().left - strip.getBoundingClientRect().left - 2;
}

function renderSummary(snap) {
  const { s, list, total, over, mealCount, distinct } = snap;
  $('#plan-meta').textContent = `${plural(s.people, 'person', 'people')}, ${snap.mealsLabel} for 7 days. Prices at ${snap.where}.`;
  $('#sum-total').textContent = money(total);
  $('#sum-of').textContent = `of your ${money(s.budget)} budget`;
  const pct = s.budget > 0 ? Math.min(100, (total / s.budget) * 100) : 100;
  const meter = $('#meter');
  meter.classList.toggle('is-over', over);
  meter.setAttribute('aria-label', over ? `Over budget by ${money(total - s.budget)}` : `${Math.round(pct)} percent of budget used`);
  $('#meter-fill').style.width = `${pct}%`;
  $('#sum-left').textContent = over ? `${money(total - s.budget)} over` : `${money(s.budget - total)} left`;
  $('#sum-daily').textContent = `About ${money(total / s.people / 7)} per person a day`;
  $('#sum-meals').textContent = mealCount;
  $('#sum-dishes').textContent = distinct;
  $('#sum-leftover').textContent = money(list.leftover);
}

function slotHtml(slot, idx, order) {
  const s = state.settings;
  const r = P.getRecipe(slot.id);
  const cost = P.recipeCost(r, s.people, s).total;
  const day = P.DAYS[slot.day];
  const meal = mealName(slot.meal).toLowerCase();
  const kept = !!slot.kept;
  return `<li class="slot">
    ${plateImg(r.id, 64, order)}
    <div class="slot-text">
      <span class="slot-meal">${mealName(slot.meal)}<span class="kept-tag" data-kept-tag="${idx}"${kept ? '' : ' hidden'}>${ICONS.lock}Locked</span></span>
      <button type="button" class="link-btn slot-dish" data-open="${r.id}">${esc(r.name)}</button>
      <span class="slot-sub">${esc(r.local)}, ${r.time} min</span>
    </div>
    <div class="slot-side">
      <span class="slot-cost num" title="What this meal’s ingredients cost">${money(cost)}</span>
      <button type="button" class="btn btn-small btn-icon keep-btn" data-keep="${idx}" aria-pressed="${kept}" aria-label="Lock ${esc(r.name)} on ${day} ${meal}" title="Lock this dish so Shuffle keeps it">${kept ? ICONS.lock : ICONS.unlock}</button>
      <button type="button" class="btn btn-small" data-swap="${idx}" aria-label="Swap ${day} ${meal}, ${esc(r.name)}">${ICONS.swap}Swap</button>
    </div>
  </li>`;
}

function toggleKeep(idx) {
  const slot = state.slots[idx];
  if (!slot) return;
  if (slot.kept) delete slot.kept; else slot.kept = true;
  // Update every copy of this slot in place (Home and Meal plan) so focus stays put.
  $$(`[data-keep="${idx}"]`).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(!!slot.kept));
    btn.innerHTML = slot.kept ? ICONS.lock : ICONS.unlock;
  });
  $$(`[data-kept-tag="${idx}"]`).forEach((tag) => { tag.hidden = !slot.kept; });
  save();
  const r = P.getRecipe(slot.id);
  toast(slot.kept ? `${r.name} is locked. Shuffle won’t change it.` : `${r.name} is unlocked.`);
}

function renderWeek() {
  const week = $('#week');
  const t = todayIndex();
  let i = 0;
  week.innerHTML = P.DAYS.map((day, d) => {
    const items = state.slots.map((slot, idx) => ({ slot, idx })).filter((x) => x.slot.day === d).map(({ slot, idx }) => slotHtml(slot, idx, i++)).join('');
    const isToday = d === t;
    return `<article class="day${isToday ? ' is-today' : ''}"><h2 class="day-name">${day}${isToday ? '<span class="day-today">Today</span>' : ''}</h2><ul class="slots">${items}</ul></article>`;
  }).join('');
  week.classList.remove('is-new');
  if (state.animate) {
    void week.offsetWidth;
    week.classList.add('is-new');
    state.animate = false;
  }
}

const byIngredientName = (a, b) => INGREDIENTS[a.id].name.localeCompare(INGREDIENTS[b.id].name);
const sumCost = (items) => items.reduce((a, x) => a + x.cost, 0);

// Sections of the list (meat, vegetables…), with a heading at the given level.
function shopGroupsHtml(items, tag) {
  return CATEGORIES.map((cat) => {
    const mine = items.filter((x) => INGREDIENTS[x.id].cat === cat.id).sort(byIngredientName);
    if (!mine.length) return '';
    return `<div class="shop-group"><${tag} class="shop-group-title">${esc(cat.name)}</${tag}><ul>${mine.map((x) => {
      const need = needText(x);
      const done = state.checked.has(x.id);
      return `<li${done ? ' class="is-done"' : ''}><label class="shop-item"><input type="checkbox" data-item="${x.id}" ${done ? 'checked' : ''}>
        <span class="shop-item-name"><span>${esc(INGREDIENTS[x.id].name)}</span><small>${esc(buyText(x))}${need ? `, ${esc(need)}` : ''}</small></span>
        <span class="shop-item-price"><span class="num">${money(x.cost)}</span>${P.myPrice(x.id, x.store) ? '<small class="price-yours">your price</small>' : ''}</span></label></li>`;
    }).join('')}</ul></div>`;
  }).join('');
}

function renderList(snap) {
  const { list, toBuy, s } = snap;
  const pantry = list.items.filter((x) => x.pantry);
  const split = !!s.store2;
  $('#list-meta').textContent = split
    ? `${plural(toBuy.length, 'item', 'items')} for ${plural(s.people, 'person', 'people')}, split between ${snap.where}. Tick items as you shop.`
    : `${plural(toBuy.length, 'item', 'items')} for ${plural(s.people, 'person', 'people')} at ${snap.where}. Tick items as you shop.`;

  // Shopping at two places: one part of the list for each store.
  const body = split
    ? P.shopStores(s).map((storeId) => {
      const mine = toBuy.filter((x) => x.store === storeId);
      if (!mine.length) return '';
      const store = P.getStore(storeId);
      return `<section class="shop-store" aria-labelledby="shop-at-${storeId}">
        <h2 class="shop-store-title" id="shop-at-${storeId}">At ${esc(store.name)} <span class="shop-store-sum">${plural(mine.length, 'item', 'items')}, <span class="num">${money(sumCost(mine))}</span></span></h2>
        <div class="shop-store-items">${shopGroupsHtml(mine, 'h3')}</div>
      </section>`;
    }).join('')
    : shopGroupsHtml(toBuy, 'h2');

  const pantryHtml = pantry.length
    ? `<div class="shop-group shop-pantry"><h2 class="shop-group-title">From your pantry (not in the total)</h2><ul>${pantry.sort(byIngredientName).map((x) => {
      const a = kitchenAmount(x.id, x.qty);
      return `<li><span>${esc(INGREDIENTS[x.id].name)}</span><span>about ${esc(a.main)}</span></li>`;
    }).join('')}</ul></div>`
    : '';

  const el = $('#list-body');
  el.classList.toggle('by-store', split);
  el.innerHTML = body + pantryHtml;
  $('#list-total').textContent = money(list.total);
  $('#hide-done').checked = state.hideDone;
  updateDoneVisibility();
  renderListTip(snap);
}

// A one-line nudge above the list when shopping somewhere else saves money.
function renderListTip(snap) {
  const tip = $('#list-tip');
  const a = snap.advice;
  if (!a || !a.change || a.saves < P.WORTH_IT) { tip.hidden = true; return; }
  tip.innerHTML = `<strong>Tipid tip:</strong> ${esc(adviceSentence(a))} <a href="#/tipid">See how</a>`;
  tip.hidden = false;
}

// With "Hide items in my basket" on, ticked items and emptied sections drop out of view.
function updateDoneVisibility() {
  const body = $('#list-body');
  body.classList.toggle('hide-done', state.hideDone);
  let left = 0;
  $$('.shop-group:not(.shop-pantry)', body).forEach((group) => {
    const open = $$('li', group).filter((li) => !li.classList.contains('is-done')).length;
    left += open;
    group.hidden = state.hideDone && open === 0;
  });
  $$('.shop-store', body).forEach((part) => {
    part.hidden = state.hideDone && !$$('li:not(.is-done)', part).length;
  });
  const allDone = state.hideDone && left === 0 && $$('.shop-item', body).length > 0;
  $('#list-alldone').hidden = !allDone;
}

function renderProgress(snap = snapshot()) {
  const { toBuy } = snap;
  const done = toBuy.filter((x) => state.checked.has(x.id));
  const doneCost = done.reduce((a, x) => a + x.cost, 0);
  const totalCost = toBuy.reduce((a, x) => a + x.cost, 0);
  const pct = toBuy.length ? (done.length / toBuy.length) * 100 : 0;
  const left = toBuy.length - done.length;
  const html = `<div class="progress-text"><strong>${done.length} of ${plural(toBuy.length, 'item', 'items')} in your basket</strong><span>${left ? `${money(totalCost - doneCost)} still to buy` : 'All done'}</span></div>
    <div class="progress" role="progressbar" aria-label="Shopping progress" aria-valuemin="0" aria-valuemax="${toBuy.length}" aria-valuenow="${done.length}"><span style="width:${pct}%"></span></div>`;
  $$('[data-progress]').forEach((el) => { el.innerHTML = html; });
  [$('#sb-badge'), $('#tab-badge')].forEach((badge) => {
    badge.hidden = left === 0;
    badge.innerHTML = `${left}<span class="visually-hidden"> left to buy</span>`;
  });
}

// The list as plain text: what's still to buy, then what's already in the basket.
function listAsText() {
  const s = state.settings;
  const list = P.shoppingList(state.slots.map((x) => x.id), s);
  const toBuy = list.items.filter((x) => !x.pantry);
  const bought = toBuy.filter((x) => state.checked.has(x.id));
  const left = toBuy.filter((x) => !state.checked.has(x.id));
  const leftCost = left.reduce((a, x) => a + x.cost, 0);
  const byName = byIngredientName;
  const lines = [`Hapag shopping list, ${P.storesName(s)}`];
  lines.push(bought.length
    ? `Still to buy: ${money(leftCost)} (whole list ${money(list.total)}) for ${plural(s.people, 'person', 'people')}`
    : `Total: ${money(list.total)} for ${plural(s.people, 'person', 'people')}`);
  lines.push('');
  const sections = (items) => {
    for (const cat of CATEGORIES) {
      const mine = items.filter((x) => INGREDIENTS[x.id].cat === cat.id);
      if (!mine.length) continue;
      lines.push(cat.name);
      for (const x of mine.sort(byName)) lines.push(`- ${INGREDIENTS[x.id].name}: ${buyText(x)} (${money(x.cost)})`);
      lines.push('');
    }
  };
  if (s.store2) {
    for (const storeId of P.shopStores(s)) {
      const mine = left.filter((x) => x.store === storeId);
      if (!mine.length) continue;
      lines.push(`AT ${P.getStore(storeId).name.toUpperCase()} (${money(mine.reduce((a, x) => a + x.cost, 0))})`, '');
      sections(mine);
    }
  } else {
    sections(left);
  }
  if (bought.length) {
    lines.push('Already in the basket');
    for (const x of bought.sort(byName)) lines.push(`- ${INGREDIENTS[x.id].name}`);
    lines.push('');
  }
  const pantry = list.items.filter((x) => x.pantry);
  if (pantry.length) {
    lines.push('From your pantry');
    for (const x of pantry.sort(byName)) lines.push(`- ${INGREDIENTS[x.id].name}: about ${kitchenAmount(x.id, x.qty).main}`);
  }
  return lines.join('\n').trim();
}

// Phones get a "Send list" button that opens the share sheet (Messenger, Viber, SMS…).
const canShare = typeof navigator.share === 'function';
function setupShare() {
  const useShare = canShare && touchQuery.matches;
  $('#share-btn').hidden = !useShare;
  $('#copy-btn').hidden = useShare;
}

async function shareList() {
  if (!state.slots) return;
  try {
    await navigator.share({ title: 'Hapag shopping list', text: listAsText() });
  } catch (err) {
    if (err && err.name === 'AbortError') return; // closed the share sheet
    copyList();
  }
}

async function copyList() {
  if (!state.slots) return;
  const text = listAsText();
  try {
    await navigator.clipboard.writeText(text);
    toast('Shopping list copied');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? 'Shopping list copied' : 'Copying isn’t allowed here. Use Print instead.');
  }
}

/* ---------- Downloads (Excel and Word) ---------- */

async function download(kind, button) {
  if (!state.slots) { toast('Plan a week first.'); return; }
  const buttons = $$(`[data-download="${kind}"]`);
  buttons.forEach((b) => { b.disabled = true; });
  try {
    const mod = await import('./export.js');
    const now = new Date();
    const bytes = kind === 'xlsx'
      ? mod.buildWorkbook(state.settings, state.slots, state.checked, now)
      : mod.buildDocument(state.settings, state.slots, state.checked, now);
    const blob = new Blob([bytes], { type: mod.MIME[kind] });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mod.fileName(kind, now);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    toast(`Downloaded ${a.download}`);
  } catch (err) {
    console.error(err);
    toast('The download didn’t work. Try again.');
  } finally {
    buttons.forEach((b) => { b.disabled = false; });
    button?.focus?.();
  }
}

/* ---------- Keep the screen on (while shopping or cooking) ---------- */

const canWake = 'wakeLock' in navigator && window.isSecureContext;
const wake = { want: false, sentinel: null };

function syncWakeSwitches() {
  $$('[data-wake]').forEach((el) => { el.checked = wake.want; });
}

async function acquireWake() {
  if (!wake.want || wake.sentinel || document.visibilityState !== 'visible') return;
  try {
    const sentinel = await navigator.wakeLock.request('screen');
    wake.sentinel = sentinel;
    // The browser lets go when the tab is hidden; we ask again when it's back.
    sentinel.addEventListener('release', () => { if (wake.sentinel === sentinel) wake.sentinel = null; });
  } catch {
    wake.want = false;
    syncWakeSwitches();
    toast('This device didn’t allow keeping the screen on.');
  }
}

async function setWake(on) {
  wake.want = on;
  syncWakeSwitches();
  if (on) {
    await acquireWake();
    if (wake.want) toast('Your screen will stay on while Hapag is open');
  } else if (wake.sentinel) {
    const sentinel = wake.sentinel;
    wake.sentinel = null;
    await sentinel.release().catch(() => undefined);
  }
}

function bindWake() {
  if (!canWake) return;
  $$('[data-wake-wrap]').forEach((el) => { el.hidden = false; });
  document.addEventListener('change', (e) => { if (e.target.matches('[data-wake]')) setWake(e.target.checked); });
  document.addEventListener('visibilitychange', acquireWake);
}

/* ---------- Text size and theme ---------- */

const DISPLAY_KEY = 'hapag:display';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const displayDialog = $('#display-dialog');

function loadDisplay() {
  try {
    const d = JSON.parse(localStorage.getItem(DISPLAY_KEY)) || {};
    return { size: ['large', 'xl'].includes(d.size) ? d.size : 'normal', theme: ['glass', 'light', 'dark', 'auto'].includes(d.theme) ? d.theme : 'glass' };
  } catch {
    return { size: 'normal', theme: 'glass' };
  }
}
const display = loadDisplay();

function applyDisplay() {
  if (display.size === 'normal') root.removeAttribute('data-text'); else root.setAttribute('data-text', display.size);
  const theme = display.theme === 'glass' ? 'glass'
    : display.theme === 'dark' || (display.theme === 'auto' && darkQuery.matches) ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);
  $('meta[name="theme-color"]').setAttribute('content', { glass: '#0A0720', dark: '#0A0F1C', light: '#16213A' }[theme]);
  moveIndicator(false); // menu items change height with the text
}

function openDisplay() {
  $$('input[name="dp-size"]', displayDialog).forEach((el) => { el.checked = el.value === display.size; });
  $$('input[name="dp-theme"]', displayDialog).forEach((el) => { el.checked = el.value === display.theme; });
  displayDialog.showModal();
  $('input[name="dp-size"]:checked', displayDialog)?.focus();
}

function bindDisplay() {
  applyDisplay();
  displayDialog.addEventListener('change', (e) => {
    if (e.target.name === 'dp-size') display.size = e.target.value;
    else if (e.target.name === 'dp-theme') display.theme = e.target.value;
    else return;
    try { localStorage.setItem(DISPLAY_KEY, JSON.stringify(display)); } catch { /* still applies for this visit */ }
    applyDisplay();
  });
  displayDialog.addEventListener('click', (e) => { if (e.target === displayDialog) displayDialog.close(); });
  darkQuery.addEventListener('change', () => { if (display.theme === 'auto') applyDisplay(); });
}

/* ---------- Welcome guide ---------- */

function dismissWelcome() {
  state.welcomed = true;
  save();
  $('#welcome').hidden = true;
  $('#ov-title').focus();
  toast('Guide hidden. Text size and theme are in the menu.');
}

/* ---------- Swap dialog ---------- */

const swapDialog = $('#swap-dialog');

function openSwap(index) {
  const s = state.settings;
  const slot = state.slots[index];
  const current = P.getRecipe(slot.id);
  const currentTotal = P.shoppingTotal(state.slots.map((x) => x.id), s);
  const options = P.swapOptions(state.slots, index, s).filter((o) => !o.sameDay);
  $('#sw-content').innerHTML = `
    <div class="dialog-bar"><form method="dialog"><button class="dialog-close" aria-label="Close">${ICONS.close}</button></form></div>
    <div class="sw-head">
      <h2 id="sw-title">Swap ${P.DAYS[slot.day]} ${mealName(slot.meal).toLowerCase()}</h2>
      <p>Replacing ${esc(current.name)}. Your total is ${money(currentTotal)}.</p>
    </div>
    ${options.length ? '' : '<p class="sw-empty">No other dishes match your preferences for this meal.</p>'}
    <ul class="sw-list">${options.map((o, i) => {
      const per = P.recipeCost(o.recipe, s.people, s).perServing;
      const d = Math.round(o.delta);
      const cls = d < 0 ? 'is-down' : 'is-up';
      const deltaText = d === 0 ? 'No change' : `${d > 0 ? '+' : '−'}${money(Math.abs(d))}`;
      const overNote = o.total > s.budget + 0.5 ? '<small class="over">Over budget</small>' : '<small>to total</small>';
      const onDays = [...new Set(state.slots.filter((x) => x.id === o.recipe.id).map((x) => P.DAYS[x.day]))];
      const already = onDays.length ? `<span class="sw-already">Already on ${esc(onDays.join(', '))}</span>` : '';
      // Too many choices at once makes picking harder: the best few first, the rest on request.
      return `<li${i >= SWAP_FIRST ? ' class="sw-more" hidden' : ''}><button type="button" class="sw-option" data-choose="${o.recipe.id}">
        ${plateImg(o.recipe.id, 44)}
        <span class="sw-name"><strong>${esc(o.recipe.name)}</strong><span>${esc(o.recipe.local)}, ${money(per)} per serving</span>${already}</span>
        <span class="sw-delta num ${cls}">${deltaText}${overNote}</span>
      </button></li>`;
    }).join('')}</ul>
    ${options.length > SWAP_FIRST ? `<div class="sw-foot"><p>Showing the ${SWAP_FIRST} cheapest choices.</p><button type="button" class="btn btn-small" data-show-all>Show all ${options.length} dishes</button></div>` : ''}`;
  swapDialog.dataset.index = index;
  swapDialog.showModal();
  $('.sw-option', swapDialog)?.focus();
}

const SWAP_FIRST = 6;

swapDialog.addEventListener('click', (e) => {
  const more = e.target.closest('[data-show-all]');
  if (more) {
    $$('.sw-more', swapDialog).forEach((li) => { li.hidden = false; });
    more.closest('.sw-foot').remove();
    $(`.sw-list li:nth-child(${SWAP_FIRST + 1}) .sw-option`, swapDialog)?.focus();
    return;
  }
  const btn = e.target.closest('[data-choose]');
  if (btn) {
    const index = Number(swapDialog.dataset.index);
    // A dish the cook picked by hand stays when they shuffle the rest.
    state.slots[index] = { ...state.slots[index], id: btn.dataset.choose, kept: true };
    swapDialog.close();
    renderAll();
    save();
    toast(`Swapped in ${P.getRecipe(btn.dataset.choose).name} and locked it`);
    // The old button was redrawn; put focus back on the new one.
    $(`.view:not([hidden]) [data-swap="${index}"]`)?.focus();
    return;
  }
  if (e.target === swapDialog) swapDialog.close();
});

/* ---------- Recipe dialog ---------- */

const recipeDialog = $('#recipe-dialog');

function openRecipe(id, servings) {
  const r = P.getRecipe(id);
  if (!r) return;
  recipeDialog.dataset.id = id;
  recipeDialog.dataset.servings = servings || state.settings.people;
  renderRecipeDialog();
  if (!recipeDialog.open) recipeDialog.showModal();
  recipeDialog.scrollTop = 0;
  $('.dialog-close', recipeDialog)?.focus();
}

function renderRecipeDialog() {
  const s = state.settings;
  const r = P.getRecipe(recipeDialog.dataset.id);
  const servings = Math.min(12, Math.max(1, Number(recipeDialog.dataset.servings) || 4));
  const where = P.storesShort(s);
  const cost = P.recipeCost(r, servings, s);
  const photo = PHOTOS[r.id];
  const done = state.stepsDone.get(r.id) || new Set();
  const lines = P.recipeLines(r, servings, s.includeRice);
  const ing = lines.map((line) => {
    const info = INGREDIENTS[line.id];
    const amt = kitchenAmount(line.id, line.qty);
    const isPantry = info.pantry && s.havePantry;
    const { name, note } = ingredientLabel(line);
    const price = isPantry ? '<span class="ing-cost is-pantry">pantry</span>' : `<span class="ing-cost num">${money(line.qty * P.bestUnitPrice(line.id, s))}</span>`;
    return `<li><span class="ing-amt">${esc(amt.main)}${amt.extra ? `<small>${esc(amt.extra)}</small>` : ''}</span><span class="ing-name">${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</span>${price}</li>`;
  }).join('');

  $('#rd-content').innerHTML = `
    <div class="dialog-bar"><form method="dialog"><button class="dialog-close" aria-label="Close recipe">${ICONS.close}</button></form></div>
    <figure class="rd-figure">
      <img src="img/dishes/${r.id}.jpg" alt="${esc(r.name)}" width="${photo?.w || 900}" height="${photo?.h || 600}">
      <figcaption class="photo-credit">${credit(r.id)}</figcaption>
    </figure>
    <div class="rd-body">
      <div class="rd-kicker"><span>${esc(r.local)}</span><span class="pill">${r.cuisine === 'filipino' ? 'Filipino' : 'International'}</span></div>
      <h2 id="rd-title">${esc(r.name)}</h2>
      <p class="rd-blurb">${esc(r.blurb)}</p>
      <div class="rd-facts">
        <div><span class="fact-label">Time</span><strong class="fact-value num">${r.time} min</strong></div>
        <div><span class="fact-label" id="rd-serv-label">Servings</span>
          <div class="stepper stepper-sm" role="group" aria-labelledby="rd-serv-label">
            <button type="button" class="stepper-btn" data-serv="-1" aria-label="Fewer servings">−</button>
            <input type="number" min="1" max="12" value="${servings}" id="rd-servings" aria-label="Servings">
            <button type="button" class="stepper-btn" data-serv="1" aria-label="More servings">+</button>
          </div>
        </div>
        <div><span class="fact-label">Cost at ${esc(where)}</span><strong class="fact-value num">${money(cost.total)}</strong><span class="fact-sub">${money(cost.perServing)} per serving</span></div>
        <div><span class="fact-label">Good for</span><strong class="fact-text">${r.meals.map(mealName).join(', ')}</strong></div>
      </div>
      <div class="rd-cols">
        <section aria-labelledby="rd-ing">
          <h3 id="rd-ing">Ingredients</h3>
          <ul class="ing-list">${ing}</ul>
          ${s.havePantry ? '<p class="rd-note">Pantry basics aren’t counted in the cost.</p>' : ''}
        </section>
        <section aria-labelledby="rd-steps">
          <div class="steps-head">
            <h3 id="rd-steps">Steps</h3>
            ${canWake ? `<label class="switch"><input type="checkbox" data-wake${wake.want ? ' checked' : ''}><span>Keep screen on</span></label>` : ''}
          </div>
          <p class="steps-hint">Tap a step when it’s done.</p>
          <ol class="steps">${r.steps.map((st, i) => `<li><label class="step"><input type="checkbox" data-step="${i}"${done.has(i) ? ' checked' : ''}><span class="step-num" aria-hidden="true"><span class="n">${i + 1}</span>${ICONS.check}</span><span class="step-text"><span class="visually-hidden">Step ${i + 1}: </span>${esc(st)}</span></label></li>`).join('')}</ol>
          ${servings !== P.BASE_SERVINGS ? `<p class="rd-note">Amounts written in the steps, like water, are for ${P.BASE_SERVINGS} servings. Adjust them for ${plural(servings, 'serving', 'servings')}.</p>` : ''}
        </section>
      </div>
    </div>`;
}

recipeDialog.addEventListener('click', (e) => {
  const step = e.target.closest('[data-serv]');
  if (step) {
    const n = Math.min(12, Math.max(1, Number(recipeDialog.dataset.servings) + Number(step.dataset.serv)));
    recipeDialog.dataset.servings = n;
    renderRecipeDialog();
    $(`[data-serv="${step.dataset.serv}"]`, recipeDialog)?.focus();
    return;
  }
  if (e.target === recipeDialog) recipeDialog.close();
});
recipeDialog.addEventListener('change', (e) => {
  if (e.target.dataset.step !== undefined) {
    const id = recipeDialog.dataset.id;
    const done = state.stepsDone.get(id) || new Set();
    const n = Number(e.target.dataset.step);
    if (e.target.checked) done.add(n); else done.delete(n);
    state.stepsDone.set(id, done);
    return;
  }
  if (e.target.id === 'rd-servings') {
    const n = numberFrom(e.target, Number(recipeDialog.dataset.servings) || state.settings.people, 'Type the number of servings, like 4.');
    recipeDialog.dataset.servings = Math.min(12, Math.max(1, Math.round(n)));
    renderRecipeDialog();
    $('#rd-servings', recipeDialog)?.focus();
  }
});

/* ---------- What can I cook ---------- */

const pickableIds = (() => {
  const used = new Set();
  for (const r of RECIPES) for (const x of r.ingredients) used.add(x.id);
  return [...used].filter((id) => !INGREDIENTS[id].pantry && id !== 'rice');
})();

function buildPicker() {
  $('#assume-basics').checked = state.assumeBasics;
  $('#ing-groups').innerHTML = CATEGORIES.map((cat) => {
    const ids = pickableIds.filter((id) => INGREDIENTS[id].cat === cat.id).sort((a, b) => shortName(a).localeCompare(shortName(b)));
    if (!ids.length) return '';
    return `<div class="picker-group" data-group="${cat.id}"><h3>${esc(cat.name)}</h3><div class="chips chips-sm">${ids.map((id) => `<label class="chip" data-name="${esc(INGREDIENTS[id].name.toLowerCase())}"><input type="checkbox" data-have="${id}" ${state.have.has(id) ? 'checked' : ''}><span>${esc(shortName(id))}</span></label>`).join('')}</div></div>`;
  }).join('');
}

function filterPicker() {
  const q = $('#ing-search').value.trim().toLowerCase();
  $$('.picker-group').forEach((g) => {
    let shown = 0;
    $$('.chip', g).forEach((chip) => {
      const hit = !q || chip.dataset.name.includes(q);
      chip.hidden = !hit;
      if (hit) shown++;
    });
    g.hidden = shown === 0;
  });
}

function renderCook() {
  const n = state.have.size;
  $('#picked-count').textContent = n ? `${plural(n, 'ingredient', 'ingredients')} selected` : 'Nothing selected';
  const box = $('#cook-results');
  if (!n) {
    box.innerHTML = `<div class="empty">
      <h2>Start with what you have</h2>
      <p>Tick a few ingredients, like eggs, tomatoes or chicken. Dishes you can cook will show up here.</p>
      <button type="button" class="btn" data-sample>Try eggs, tomatoes, onion and garlic</button>
    </div>`;
    return;
  }
  const s = state.settings;
  const where = P.storesShort(s);
  const matches = P.matchRecipes(state.have, state.assumeBasics);
  const ready = matches.filter((m) => m.missing.length === 0);
  const almost = matches.filter((m) => m.missing.length > 0 && m.missing.length <= 2);
  const card = (m) => {
    const r = m.recipe;
    const status = m.missing.length
      ? `<p class="match-need"><strong>Need ${esc(m.missing.map(shortName).join(', '))}</strong>, about ${money(P.missingCost(r, m.missing, s))} at ${esc(where)}</p>`
      : '<p class="match-ready">You have everything</p>';
    return `<article class="match">${plateImg(r.id, 60)}<div><h3><button type="button" class="link-btn" data-open="${r.id}">${esc(r.name)}</button></h3><p class="match-sub">${esc(r.local)}, ${r.time} min</p>${status}</div></article>`;
  };
  let html = '';
  if (ready.length) html += `<section><h2>Ready to cook (${ready.length})</h2><div class="match-list">${ready.map(card).join('')}</div></section>`;
  if (almost.length) html += `<section><h2>Missing one or two things (${almost.length})</h2><div class="match-list">${almost.map(card).join('')}</div></section>`;
  if (!html) {
    html = '<div class="empty"><h2>Nothing fits yet</h2><p>No dish can be made with what you’ve ticked, even with one or two extra items. Add a few more ingredients, like a meat, fish or vegetable.</p></div>';
  }
  if (!state.assumeBasics) {
    html += '<p class="hint">Rice and pantry basics are counted as missing. Turn on “I have rice and pantry basics” if you have them.</p>';
  }
  box.innerHTML = html;
}

function bindPicker() {
  $('#ing-groups').addEventListener('change', (e) => {
    const id = e.target.dataset.have;
    if (!id) return;
    if (e.target.checked) state.have.add(id); else state.have.delete(id);
    renderCook();
    save();
  });
  $('#ing-search').addEventListener('input', filterPicker);
  $('#assume-basics').addEventListener('change', (e) => { state.assumeBasics = e.target.checked; renderCook(); save(); });
  $('#clear-picked').addEventListener('click', () => {
    state.have.clear();
    $$('[data-have]').forEach((el) => { el.checked = false; });
    renderCook();
    save();
  });
  $('#cook-results').addEventListener('click', (e) => {
    if (!e.target.closest('[data-sample]')) return;
    ['egg', 'tomato', 'onion', 'garlic'].forEach((id) => state.have.add(id));
    $$('[data-have]').forEach((el) => { el.checked = state.have.has(el.dataset.have); });
    renderCook();
    save();
  });
}

/* ---------- Recipes ---------- */

function renderRecipes() {
  const s = state.settings;
  const f = state.filter;
  const q = f.q.trim().toLowerCase();
  const filipino = RECIPES.filter((r) => r.cuisine === 'filipino').length;
  $('#recipes-sub').textContent = `${RECIPES.length} dishes, ${filipino} of them Filipino. Prices are per serving at ${P.storesShort(s)}.`;
  const withCost = RECIPES.map((r) => ({ r, per: P.recipeCost(r, P.BASE_SERVINGS, s).perServing }));
  const list = withCost.filter(({ r }) => {
    if (f.cuisine !== 'all' && r.cuisine !== f.cuisine) return false;
    if (f.meal === 'breakfast' && !r.meals.includes('breakfast')) return false;
    if (f.meal === 'main' && !r.meals.some((m) => m === 'lunch' || m === 'dinner')) return false;
    if (f.protein && r.protein !== f.protein) return false;
    if (q) {
      const hay = [r.name, r.local, r.blurb, ...r.ingredients.map((x) => INGREDIENTS[x.id].name)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  list.sort((a, b) => {
    if (f.sort === 'time') return a.r.time - b.r.time || a.per - b.per;
    if (f.sort === 'name') return a.r.name.localeCompare(b.r.name);
    return a.per - b.per;
  });
  $('#recipe-count').textContent = list.length === RECIPES.length ? `Showing all ${list.length} dishes` : `Showing ${list.length} of ${RECIPES.length} dishes`;
  const grid = $('#recipe-grid');
  if (!list.length) {
    grid.innerHTML = '<p class="no-results">No dishes match. Try a different search or clear a filter.</p>';
    return;
  }
  grid.innerHTML = list.map(({ r, per }) => `<article class="card">
      <div class="card-media">
        <img src="img/dishes/sm/${r.id}.jpg" alt="" width="560" height="420" loading="lazy" decoding="async">
        <span class="price-tag num">${money(per)} <small>per serving</small></span>
      </div>
      <div class="card-body">
        <h2><button type="button" class="link-btn" data-open="${r.id}">${esc(r.name)}</button></h2>
        <p class="card-local">${esc(r.local)}</p>
        <p class="card-meta"><span>${ICONS.clock}${r.time} min</span><span>${esc(PROTEINS[r.protein])}</span></p>
      </div>
    </article>`).join('');
}

function bindRecipes() {
  let t;
  $('#recipe-search').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { state.filter.q = e.target.value; renderRecipes(); }, 120);
  });
  // Only the cuisine buttons: other button groups (like My prices) have their own handlers.
  $$('[data-cuisine]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-cuisine]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    state.filter.cuisine = btn.dataset.cuisine;
    renderRecipes();
  }));
  $('#recipe-meal').addEventListener('change', (e) => { state.filter.meal = e.target.value; renderRecipes(); });
  $('#recipe-protein').addEventListener('change', (e) => { state.filter.protein = e.target.value; renderRecipes(); });
  $('#recipe-sort').addEventListener('change', (e) => { state.filter.sort = e.target.value; renderRecipes(); });
}

/* ---------- Tipid tips ---------- */

// Plain words for each section, for sentences like "meat, fish and vegetables".
const CAT_WORDS = { meat: 'meat', seafood: 'fish', produce: 'vegetables', eggs: 'eggs', dry: 'rice', bakery: 'bread', canned: 'canned goods', condiments: 'sauces' };
const andList = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);
const storeShort = (id) => P.getStore(id).short;
const storeName = (id) => P.getStore(id).name;

// "Shop at Palengke and O!Save" or "Shop at Puregold"
function adviceTitle(a) {
  return `Shop at ${andList(a.best.stores.map(storeShort))}`;
}

// One sentence with the money: used above the shopping list and on Home.
function adviceSentence(a) {
  const s = state.settings;
  if (a.best.stores.length === 2) {
    const [x, y] = a.best.parts;
    return `Buy ${andList(x.cats.map((c) => CAT_WORDS[c]))} at ${storeShort(x.id)}, and ${andList(y.cats.map((c) => CAT_WORDS[c]))} at ${storeShort(y.id)}, to save about ${money(a.saves)} this week, fare included.`;
  }
  return `This list costs about ${money(a.saves)} less at ${storeShort(a.best.stores[0])}${s.store2 ? ', counting the fare you’d skip' : ''}.`;
}

// Why one store is enough: what a second stop would add, and why it isn't worth it.
// Only when the cheapest pair includes the store we're recommending.
function secondStopNote(a, storeId) {
  if (!a.pair || !a.pair.stores.includes(storeId)) return '';
  const other = a.pair.parts.find((p) => p.id !== storeId);
  const alone = a.single.find((x) => x.id === storeId);
  if (!other || !other.count || !alone) return '';
  const gain = alone.total - a.pair.total;
  if (gain < 1) return '';
  const what = andList(other.cats.map((c) => CAT_WORDS[c]));
  const net = gain - a.fare;
  return `<p class="advice-note">Buying ${esc(what)} at ${esc(storeShort(other.id))} would save another ${money(gain)}, ${net <= 0 ? `not enough to cover a ${money(a.fare)} ride` : `only ${money(net)} after the ${money(a.fare)} fare`}. Not worth a second trip this week.</p>`;
}

function renderTipid(snap) {
  const { s, advice: a, swaps, left } = snap;
  const after = P.tipidTotal(state.slots, s, a, swaps);
  snap.after = after;
  const nowCost = a.current + (s.store2 ? s.fare : 0);
  const saveAll = Math.max(0, Math.round(nowCost - after.cost));

  // The three numbers at the top
  $('#tp-now').textContent = money(a.current);
  $('#tp-now-sub').textContent = s.store2 ? `at ${snap.whereShort}, plus ${money(s.fare)} fare` : `at ${snap.whereShort}`;
  $('#tp-after').textContent = money(after.list);
  $('#tp-after-sub').textContent = [
    `at ${P.storesShort(after.settings)}`,
    after.fare ? `plus ${money(after.fare)} fare` : '',
    swaps.length ? `with ${plural(swaps.length, 'dish swap', 'dish swaps')}` : '',
  ].filter(Boolean).join(', ');
  $('#tp-save').textContent = money(saveAll);
  $('#tp-save-sub').textContent = saveAll >= 1 ? 'this week, if you follow every tip' : 'Your week is already about as tipid as it gets';
  $('#tp-save').closest('.stat').classList.toggle('is-zero', saveAll < 1);

  // Where to buy
  let advice;
  if (a.change && a.best.stores.length === 2) {
    advice = `<div class="advice">
      <p class="advice-lead">Shop at two places this week</p>
      <ul class="advice-split">${a.best.parts.map((p) => `<li><span><strong>${esc(storeName(p.id))}</strong> for ${esc(andList(p.cats.map((c) => CAT_WORDS[c])))}</span><span class="advice-amt">${plural(p.count, 'item', 'items')}, <span class="num">${money(p.total)}</span></span></li>`).join('')}</ul>
      <p class="advice-note">That’s <strong>${money(a.saves)} less</strong> than now, after ${money(a.fare)} fare for the second stop.</p>
      <button type="button" class="btn btn-primary" data-use-stores="${a.best.stores.join(',')}">Shop at both</button>
    </div>`;
  } else if (a.change) {
    const id = a.best.stores[0];
    advice = `<div class="advice">
      <p class="advice-lead">Shop at ${esc(storeName(id))} instead</p>
      <p class="advice-note">This list costs ${money(a.best.total)} there: <strong>${money(a.saves)} less</strong> than now${s.store2 ? ', counting the fare you’d skip' : ''}.</p>
      ${secondStopNote(a, id)}
      <button type="button" class="btn btn-primary" data-use-stores="${id}">Switch to ${esc(storeShort(id))}</button>
    </div>`;
  } else {
    let note = '<p class="advice-note">It’s already the tipid choice for this list.</p>';
    if (!s.store2) note = secondStopNote(a, s.store) || note;
    const parts = s.store2
      ? `<ul class="advice-split">${P.shopStores(s).map((id) => {
        const mine = snap.toBuy.filter((x) => x.store === id);
        const cats = CATEGORIES.map((c) => c.id).filter((c) => mine.some((x) => INGREDIENTS[x.id].cat === c));
        return mine.length ? `<li><span><strong>${esc(storeName(id))}</strong> for ${esc(andList(cats.map((c) => CAT_WORDS[c])))}</span><span class="advice-amt">${plural(mine.length, 'item', 'items')}, <span class="num">${money(sumCost(mine))}</span></span></li>` : '';
      }).join('')}</ul>`
      : '';
    advice = `<div class="advice advice-ok">
      <p class="advice-lead">Keep shopping at ${esc(snap.where)}</p>${parts}
      ${note}
    </div>`;
  }
  $('#tp-advice').innerHTML = advice;

  // Every store, cheapest first
  const max = Math.max(1, ...a.single.map((x) => x.total));
  const mine = P.shopStores(s);
  $('#tp-stores').innerHTML = a.single.map((x) => {
    const yours = mine.includes(x.id);
    return `<div class="bar-row${yours ? ' is-mine' : ''}">
      <span class="bar-name">${esc(storeShort(x.id))}${yours ? '<span class="bar-yours"> (yours)</span>' : ''}</span>
      <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${((x.total / max) * 100).toFixed(1)}%"></span></span>
      <span class="bar-value num">${money(x.total)}</span>
    </div>`;
  }).join('');

  // Cheapest place for each section
  $('#tp-sections').innerHTML = a.sections.map((x) => {
    const cat = CATEGORIES.find((c) => c.id === x.cat);
    const diff = x.current - x.best.total;
    const already = diff < 0.5;
    return `<li class="tp-row">
      <span class="tp-main"><strong>${esc(cat.name)}</strong><span>Cheapest at ${esc(storeName(x.best.id))}</span></span>
      <span class="tp-side"><span class="num">${money(x.best.total)}</span><small class="${already ? 'is-ok' : 'is-save'}">${already ? 'Where you buy it now' : `${money(diff)} less than now`}</small></span>
    </li>`;
  }).join('');

  // Cheaper dishes
  const locked = keptCount();
  $('#tp-swaps').innerHTML = swaps.length
    ? `<ul class="tp-list">${swaps.map((sw) => {
      const slot = state.slots[sw.index];
      const from = P.getRecipe(sw.from);
      const to = P.getRecipe(sw.to);
      const when = `${P.DAYS[slot.day]} ${mealName(slot.meal).toLowerCase()}`;
      return `<li class="tp-row tp-swap">
        ${plateImg(to.id, 48)}
        <span class="tp-main"><span class="tp-when">${when}</span><strong>${esc(to.name)}</strong><span>instead of ${esc(from.name)}</span></span>
        <span class="tp-side"><span class="num is-save">${money(sw.saves)} less</span><button type="button" class="btn btn-small" data-tipid-swap="${sw.index}" data-to="${to.id}" aria-label="Swap ${when} to ${esc(to.name)}, ${money(sw.saves)} less">Swap</button></span>
      </li>`;
    }).join('')}</ul>${locked ? '<p class="hint tp-hint">Locked dishes are left as they are.</p>' : ''}`
    : `<p class="tp-empty">${locked ? 'Your unlocked dishes' : 'Your dishes'} are already the cheapest choices for their meals, or close to it.</p>`;

  // Fresh food left over
  $('#tp-left').innerHTML = left.length
    ? `<ul class="tp-list">${left.map((x) => `<li class="tp-row">
        <span class="tp-main"><strong>${esc(INGREDIENTS[x.id].name)}</strong><span>about ${esc(kitchenAmount(x.id, x.qty).main)} left in the pack</span></span>
        <span class="tp-side"><span class="num">${money(x.value)}</span><small>worth</small></span>
      </li>`).join('')}</ul>
      <p class="tp-note">Packs come in fixed sizes, so some food is left after the week. Freeze meat and fish you won’t use soon, or cook it next week.</p>
      <button type="button" class="btn btn-small" data-leftover-cook="${left.map((x) => x.id).join(',')}">Find dishes that use these</button>`
    : '<p class="tp-empty">Very little fresh food will be left over this week.</p>';

  renderSaveCard(snap, saveAll);
}

// Home: the two or three biggest savings, with a link to the full page.
function renderSaveCard(snap, saveAll) {
  const { advice: a, swaps } = snap;
  const rows = [];
  if (a.change) rows.push({ text: `${adviceTitle(a)}${a.best.stores.length === 2 ? ' (each item where it’s cheaper)' : ''}`, amt: a.saves });
  for (const sw of swaps.slice(0, a.change ? 2 : 3)) {
    rows.push({ text: `Cook ${P.getRecipe(sw.to).name} instead of ${P.getRecipe(sw.from).name}`, amt: sw.saves });
  }
  $('#ov-save').innerHTML = rows.length
    ? `<p class="save-lead">Up to <strong class="num">${money(saveAll)}</strong> less this week</p>
      <ul class="save-list">${rows.map((r) => `<li><span>${esc(r.text)}</span><span class="num is-save">${money(r.amt)} less</span></li>`).join('')}</ul>`
    : '<p class="tp-empty">Your week is already about as tipid as it gets. Nice planning!</p>';
}

function renderTipidEmpty() {
  ['#tp-now', '#tp-after', '#tp-save'].forEach((sel) => { $(sel).textContent = money(0); });
  ['#tp-now-sub', '#tp-after-sub', '#tp-save-sub'].forEach((sel) => { $(sel).textContent = ''; });
  $('#tp-advice').innerHTML = '<p class="tp-empty">Plan a week first. Then Hapag can compare stores and find cheaper dishes.</p>';
  ['#tp-stores', '#tp-sections', '#tp-swaps', '#tp-left', '#ov-save'].forEach((sel) => { $(sel).innerHTML = ''; });
  $('#list-tip').hidden = true;
}

function useStores(ids) {
  const [store, store2 = ''] = ids;
  state.settings = P.normalizeSettings({ ...state.settings, store, store2 });
  fillForm();
  renderAll();
  save();
  toast(store2 ? `Your list is now split between ${P.storesShort(state.settings)}` : `Prices are now at ${P.storesShort(state.settings)}`);
  $('#tp-where-title').focus();
}

function tipidSwap(index, to) {
  const slot = state.slots[index];
  if (!slot) return;
  const before = P.shoppingTotal(state.slots.map((x) => x.id), state.settings);
  state.slots[index] = { ...slot, id: to, kept: true };
  renderAll();
  save();
  const saved = before - P.shoppingTotal(state.slots.map((x) => x.id), state.settings);
  toast(`Swapped in ${P.getRecipe(to).name}: ${money(saved)} less. It’s locked.`);
  ($('[data-tipid-swap]') || $('#tp-swaps-title')).focus();
}

function cookLeftovers(ids) {
  state.have = new Set(ids.filter((id) => INGREDIENTS[id]));
  state.assumeBasics = true;
  $('#assume-basics').checked = true;
  $('#ing-search').value = '';
  filterPicker();
  $$('[data-have]').forEach((el) => { el.checked = state.have.has(el.dataset.have); });
  renderCook();
  save();
  location.hash = '#/cook';
}

/* ---------- My prices ---------- */

const CLOSE_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
const round2 = (n) => Math.round(n * 100) / 100;
const myCount = (storeId) => Object.keys(state.myPrices[storeId] || {}).length;

// Which store the price list is for: one the cook picked here, else their
// main store (so changing the main store in the settings carries over).
function priceStore() {
  const v = state.priceView;
  return v.store && STORES.some((x) => x.id === v.store) ? v.store : state.settings.store;
}

function renderPrices() {
  const v = state.priceView;
  const storeId = priceStore();
  const s = state.settings;
  $$('[data-price-scope]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.priceScope === v.scope)));
  if ($('#price-search').value !== v.q) $('#price-search').value = v.q;

  // This week's items, or everything Hapag knows a price for.
  const week = state.slots ? new Set(P.shoppingList(state.slots.map((x) => x.id), s).items.filter((x) => !x.pantry).map((x) => x.id)) : null;
  const q = v.q.trim().toLowerCase();
  const ids = Object.keys(INGREDIENTS).filter((id) => (v.scope === 'all' || !week || week.has(id)) && (!q || INGREDIENTS[id].name.toLowerCase().includes(q)));

  const html = CATEGORIES.map((cat) => {
    const rows = ids.filter((id) => INGREDIENTS[id].cat === cat.id).sort((a, b) => INGREDIENTS[a].name.localeCompare(INGREDIENTS[b].name));
    if (!rows.length) return '';
    return `<div class="price-group"><h2 class="shop-group-title">${esc(cat.name)}</h2><ul class="price-list">${rows.map((id) => priceRowHtml(id, storeId)).join('')}</ul></div>`;
  }).join('');
  $('#prices-body').innerHTML = html || `<p class="tp-empty prices-none">No items match “${esc(v.q)}”.</p>`;
  renderPricesSummary();
}

function priceRowHtml(id, storeId) {
  const ing = INGREDIENTS[id];
  const u = priceUnit(id);
  const est = P.estimatePackPrice(id, storeId) / u.perPack;
  const mine = P.myPrice(id, storeId);
  return `<li class="price-row${mine ? ' is-mine' : ''}" data-row="${id}">
    <label class="price-name" for="pr-${id}"><span>${esc(ing.name)}${ing.pantry ? ' <span class="price-tag-pantry">pantry</span>' : ''}</span><small>Hapag’s estimate: ${money(est)} ${esc(u.label)}</small></label>
    <div class="price-field">
      <div class="price-input"><span aria-hidden="true">₱</span><input id="pr-${id}" type="number" inputmode="decimal" min="0" step="any" placeholder="${Math.round(est)}" value="${mine ? round2(mine / u.perPack) : ''}" data-price="${id}" aria-describedby="pu-${id}"></div>
      <span class="price-unit" id="pu-${id}">${esc(u.label)}</span>
    </div>
    <button type="button" class="icon-btn price-reset" data-price-reset="${id}" aria-label="Use Hapag’s estimate for ${esc(ing.name)}" title="Use Hapag’s estimate"${mine ? '' : ' hidden'}>${CLOSE_ICON}</button>
  </li>`;
}

// The line above the price list: how many prices are yours, and the list total.
function renderPricesSummary() {
  const storeId = priceStore();
  const n = myCount(storeId);
  // Store menu: the cook's own stores first, with how many prices each has.
  const mine = P.shopStores(state.settings);
  const order = [...mine, ...STORES.map((x) => x.id).filter((id) => !mine.includes(id))];
  $('#price-store').innerHTML = order.map((id) => {
    return `<option value="${id}">${esc(P.getStore(id).short)}${mine.includes(id) ? ' · your store' : ''}</option>`;
  }).join('');
  $('#price-store').value = storeId;
  const elsewhere = STORES.filter((x) => x.id !== storeId && myCount(x.id)).map((x) => `${x.short} (${myCount(x.id)})`);
  const total = state.slots ? P.shoppingTotal(state.slots.map((x) => x.id), state.settings) : 0;
  const store = P.getStore(storeId);
  const yours = n ? `You’ve entered ${plural(n, 'price', 'prices')} for ${store.short}.` : `No prices of your own for ${store.short} yet. Hapag’s estimates are used.`;
  const list = state.slots ? ` Your list now costs <strong class="num">${money(total)}</strong> at ${esc(P.storesShort(state.settings))}.` : '';
  const others = elsewhere.length ? ` You also have prices for ${esc(andList(elsewhere))}.` : '';
  $('#prices-summary').innerHTML = `${esc(yours)}${list}${others}`;
  const clear = $('#prices-clear');
  clear.hidden = n === 0;
  clear.textContent = `Clear my ${plural(n, 'price', 'prices')} at ${store.short}`;
}

// Save one price (or remove it when `perUnit` is null), then refresh everything except the price list itself.
function setMyPrice(id, storeId, perUnit) {
  const u = priceUnit(id);
  const next = { ...state.myPrices, [storeId]: { ...(state.myPrices[storeId] || {}) } };
  if (perUnit === null) delete next[storeId][id]; else next[storeId][id] = perUnit * u.perPack;
  if (!Object.keys(next[storeId]).length) delete next[storeId];
  state.myPrices = P.setMyPrices(next);
  const row = $(`.price-row[data-row="${id}"]`);
  if (row) {
    row.classList.toggle('is-mine', perUnit !== null);
    $('[data-price-reset]', row).hidden = perUnit === null;
    if (perUnit === null) $('input', row).value = '';
  }
  save();
  renderAll();
  renderPricesSummary();
}

function bindPrices() {
  $('#price-store').addEventListener('change', (e) => {
    state.priceView.store = e.target.value === state.settings.store ? null : e.target.value;
    renderPrices();
  });
  $$('[data-price-scope]').forEach((b) => b.addEventListener('click', () => { state.priceView.scope = b.dataset.priceScope; renderPrices(); }));
  let t;
  $('#price-search').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { state.priceView.q = e.target.value; renderPrices(); }, 200);
  });
  $('#prices-body').addEventListener('change', (e) => {
    const id = e.target.dataset.price;
    if (!id) return;
    const storeId = priceStore();
    const raw = e.target.value.trim();
    const name = INGREDIENTS[id].name;
    if (raw === '') {
      if (P.myPrice(id, storeId)) { setMyPrice(id, storeId, null); toast(`${name}: back to Hapag’s estimate`); }
      return;
    }
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0 || n > 100000) {
      const mine = P.myPrice(id, storeId);
      e.target.value = mine ? round2(mine / priceUnit(id).perPack) : '';
      toast('Enter a price above ₱0.');
      return;
    }
    setMyPrice(id, storeId, n);
    toast(`Saved: ${name}, ${money(n)} ${priceUnit(id).label} at ${P.getStore(storeId).short}`);
  });
  // Enter saves and moves to the next item, for typing prices off a receipt.
  $('#prices-body').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.dataset.price) return;
    e.preventDefault();
    const inputs = $$('#prices-body input[data-price]');
    const next = inputs[inputs.indexOf(e.target) + 1];
    e.target.blur();
    (next || e.target).focus();
  });
  $('#prices-body').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-price-reset]');
    if (!btn) return;
    const id = btn.dataset.priceReset;
    const input = $(`#pr-${id}`);
    setMyPrice(id, priceStore(), null);
    toast(`${INGREDIENTS[id].name}: back to Hapag’s estimate`);
    input.focus();
  });
  $('#prices-clear').addEventListener('click', () => {
    const storeId = priceStore();
    const n = myCount(storeId);
    if (!n || !window.confirm(`Clear your ${plural(n, 'price', 'prices')} at ${P.getStore(storeId).name}? Hapag’s estimates will be used again.`)) return;
    const next = { ...state.myPrices };
    delete next[storeId];
    state.myPrices = P.setMyPrices(next);
    save();
    renderAll();
    renderPrices();
    toast(`Your prices at ${P.getStore(storeId).short} were cleared`);
    $('#myprices-title').focus();
  });
}

/* ---------- Chart tooltip ---------- */

function bindSpendTooltip() {
  const box = $('#ov-spend');
  const tip = document.createElement('div');
  tip.className = 'bar-tip';
  tip.hidden = true;
  tip.setAttribute('aria-hidden', 'true');
  box.appendChild(tip);
  const show = (row) => {
    if (!row) { tip.hidden = true; return; }
    tip.textContent = row.dataset.tip;
    const fill = row.querySelector('.bar-fill');
    const boxRect = box.getBoundingClientRect();
    const f = fill.getBoundingClientRect();
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max(f.right - boxRect.left, half), box.clientWidth - half);
    tip.style.left = `${x}px`;
    tip.style.top = `${f.top - boxRect.top}px`;
  };
  box.addEventListener('mouseover', (e) => show(e.target.closest('.bar-row')));
  box.addEventListener('mouseleave', () => show(null));
  box.addEventListener('focusin', (e) => show(e.target.closest('.bar-row')));
  box.addEventListener('focusout', () => show(null));
  // Keep the tooltip element when the bars re-render.
  new MutationObserver(() => { if (!box.contains(tip)) box.appendChild(tip); tip.hidden = true; }).observe(box, { childList: true });
}

/* ---------- Toast ---------- */

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
}

/* ---------- Global events ---------- */

document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) { openRecipe(open.dataset.open); return; }
  const swap = e.target.closest('[data-swap]');
  if (swap) { openSwap(Number(swap.dataset.swap)); return; }
  const keep = e.target.closest('[data-keep]');
  if (keep) { toggleKeep(Number(keep.dataset.keep)); return; }
  const stores = e.target.closest('[data-use-stores]');
  if (stores) { useStores(stores.dataset.useStores.split(',')); return; }
  const tswap = e.target.closest('[data-tipid-swap]');
  if (tswap) { tipidSwap(Number(tswap.dataset.tipidSwap), tswap.dataset.to); return; }
  const lo = e.target.closest('[data-leftover-cook]');
  if (lo) { cookLeftovers(lo.dataset.leftoverCook.split(',')); return; }
  const dl = e.target.closest('[data-download]');
  if (dl) { download(dl.dataset.download, dl); return; }
  const focusLink = e.target.closest('a[data-focus]');
  if (focusLink) {
    pendingFocus = focusLink.dataset.focus;
    if (location.hash === focusLink.getAttribute('href')) { e.preventDefault(); focusAfterRoute(currentRoute()); }
    return;
  }
  const action = e.target.closest('[data-action]');
  if (!action) return;
  const what = action.dataset.action;
  if (what === 'shuffle') {
    newPlan();
    if (!state.slots) return; // no plan possible: the alert on the page says why
    const n = keptCount();
    toast(n === 0 ? 'New dishes picked for your week' : n === 1 ? 'New dishes picked. Your locked dish stayed.' : `New dishes picked. Your ${n} locked dishes stayed.`);
  }
  if (what === 'print') window.print();
  if (what === 'copy') copyList();
  if (what === 'share') shareList();
  if (what === 'display') openDisplay();
  if (what === 'dismiss-welcome') dismissWelcome();
});

$('#list-body').addEventListener('change', (e) => {
  const id = e.target.dataset.item;
  if (!id) return;
  if (e.target.checked) state.checked.add(id); else state.checked.delete(id);
  e.target.closest('li').classList.toggle('is-done', e.target.checked);
  if (state.hideDone && e.target.checked && document.activeElement === e.target) {
    // The ticked item is about to disappear; keep focus on the list.
    const open = $$('#list-body input[data-item]');
    const pos = open.indexOf(e.target);
    const isOpen = (b) => !b.checked;
    const next = open.slice(pos + 1).find(isOpen) || open.slice(0, pos).reverse().find(isOpen);
    updateDoneVisibility();
    (next || $('#hide-done')).focus({ preventScroll: true });
  } else {
    updateDoneVisibility();
  }
  renderProgress();
  save();
});

$('#hide-done').addEventListener('change', (e) => {
  state.hideDone = e.target.checked;
  updateDoneVisibility();
  save();
});

/* ---------- Works offline, installs like an app ---------- */

function bindAppFeatures() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* the site still works without it */ });
    });
  }

  // Android and desktop Chrome offer installation; show the menu item only then.
  let installEvent = null;
  const installBtn = $('#install-btn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e;
    installBtn.hidden = false;
    moveIndicator(false);
  });
  installBtn.addEventListener('click', async () => {
    if (!installEvent) return;
    installEvent.prompt();
    const choice = await installEvent.userChoice.catch(() => null);
    installEvent = null;
    installBtn.hidden = true;
    if (choice && choice.outcome === 'accepted') toast('Hapag is on your home screen');
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; });

  window.addEventListener('offline', () => toast('You’re offline. Your plan and shopping list still work.'));
  window.addEventListener('online', () => toast('Back online'));

  // Offline and a big dish photo wasn't saved yet: show the small plate photo
  // (always saved for offline use) instead of a broken image.
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const src = img.getAttribute('src') || '';
    if (!src.startsWith('img/dishes/')) return;
    const m = src.match(/^img\/dishes\/(?:sm\/)?([a-z0-9-]+)\.jpg$/);
    if (m && !img.dataset.fallback) {
      img.dataset.fallback = '1';
      img.src = `img/dishes/sq/${m[1]}.jpg`;
    } else {
      img.style.visibility = 'hidden';
    }
  }, true);
}

/* ---------- Start ---------- */

renderAccount();
bindShell();
bindDisplay();
bindWake();
setupShare();
bindAppFeatures();
$('#welcome').hidden = state.welcomed;
buildForm();
fillForm();
bindForm();
buildPicker();
bindPicker();
bindRecipes();
bindPrices();
bindSpendTooltip();

state.slots = restoreSlots(saved.slots, state.settings);
if (state.slots) {
  renderAll();
} else {
  newPlan();
}
renderRecipes();
renderCook();
showRoute({ initial: true });
