// Builds Excel (.xlsx) and Word (.docx) files of the week plan in the browser.
// Both formats are ZIP packages of XML parts. This writes only the parts each
// app needs, so no outside library is loaded. Pure functions: no DOM access.
import { INGREDIENTS, RECIPES, CATEGORIES, PROTEINS } from './data.js';
import * as P from './planner.js';
import { money, plural, mealName, kitchenAmount, buyText, needText, packLabel, ingredientLabel } from './format.js';

/* ---------- ZIP (stored entries, no compression) ---------- */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function zip(files, date = new Date()) {
  const enc = new TextEncoder();
  const entries = files.map((f) => ({ name: enc.encode(f.name), data: typeof f.data === 'string' ? enc.encode(f.data) : f.data }));
  const time = ((date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2)) & 0xffff;
  const day = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;
  let size = 22;
  for (const e of entries) size += 30 + 46 + 2 * e.name.length + e.data.length;
  const out = new Uint8Array(size);
  const v = new DataView(out.buffer);
  let p = 0;
  for (const e of entries) {
    e.crc = crc32(e.data);
    e.offset = p;
    v.setUint32(p, 0x04034b50, true);
    v.setUint16(p + 4, 20, true);
    v.setUint16(p + 6, 0x0800, true);
    v.setUint16(p + 8, 0, true);
    v.setUint16(p + 10, time, true);
    v.setUint16(p + 12, day, true);
    v.setUint32(p + 14, e.crc, true);
    v.setUint32(p + 18, e.data.length, true);
    v.setUint32(p + 22, e.data.length, true);
    v.setUint16(p + 26, e.name.length, true);
    v.setUint16(p + 28, 0, true);
    out.set(e.name, p + 30);
    out.set(e.data, p + 30 + e.name.length);
    p += 30 + e.name.length + e.data.length;
  }
  const cdStart = p;
  for (const e of entries) {
    v.setUint32(p, 0x02014b50, true);
    v.setUint16(p + 4, 20, true);
    v.setUint16(p + 6, 20, true);
    v.setUint16(p + 8, 0x0800, true);
    v.setUint16(p + 10, 0, true);
    v.setUint16(p + 12, time, true);
    v.setUint16(p + 14, day, true);
    v.setUint32(p + 16, e.crc, true);
    v.setUint32(p + 20, e.data.length, true);
    v.setUint32(p + 24, e.data.length, true);
    v.setUint16(p + 28, e.name.length, true);
    v.setUint16(p + 30, 0, true);
    v.setUint16(p + 32, 0, true);
    v.setUint16(p + 34, 0, true);
    v.setUint16(p + 36, 0, true);
    v.setUint32(p + 38, 0, true);
    v.setUint32(p + 42, e.offset, true);
    out.set(e.name, p + 46);
    p += 46 + e.name.length;
  }
  v.setUint32(p, 0x06054b50, true);
  v.setUint16(p + 4, 0, true);
  v.setUint16(p + 6, 0, true);
  v.setUint16(p + 8, entries.length, true);
  v.setUint16(p + 10, entries.length, true);
  v.setUint32(p + 12, p - cdStart, true);
  v.setUint32(p + 16, cdStart, true);
  v.setUint16(p + 20, 0, true);
  return out;
}

/* ---------- Shared helpers ---------- */

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const PKG_RELS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const DOC_RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const CONTENT_TYPES = 'http://schemas.openxmlformats.org/package/2006/content-types';

// Escape text for XML and drop characters XML can't hold.
const x = (s) => String(s ?? '')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const r2 = (n) => Math.round(n * 100) / 100;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const byName = (a, b) => INGREDIENTS[a.id].name.localeCompare(INGREDIENTS[b.id].name);

export const MIME = {
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export function fileName(kind, date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `hapag-meal-plan-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.${kind}`;
}

// Everything both files show, worked out once.
function planData(settings, slots, checked, date) {
  const s = P.normalizeSettings(settings);
  const ids = slots.map((slot) => slot.id);
  const list = P.shoppingList(ids, s);
  const meals = slots.map((slot) => {
    const recipe = P.getRecipe(slot.id);
    return { day: P.DAYS[slot.day], dayIndex: slot.day, meal: mealName(slot.meal), recipe, cost: P.recipeCost(recipe, s.people, s).total };
  });
  const toBuy = [];
  for (const cat of CATEGORIES) {
    for (const item of list.items.filter((i) => !i.pantry && INGREDIENTS[i.id].cat === cat.id).sort(byName)) {
      const need = needText(item);
      toBuy.push({ ...item, catName: cat.name, catId: cat.id, buy: buyText(item) + (need ? `, ${need}` : '') });
    }
  }
  const pantry = list.items.filter((i) => i.pantry).sort(byName);
  const mealsLabel = s.meals.map((m) => mealName(m).toLowerCase()).join(s.meals.length === 2 ? ' and ' : ', ');
  const dateText = new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  const uses = new Map();
  for (const id of ids) uses.set(id, (uses.get(id) || 0) + 1);
  return { s, where: P.storesName(s), split: !!s.store2, list, meals, toBuy, pantry, mealsLabel, dateText, checked: new Set(checked || []), uses };
}

/* ---------- Excel ---------- */

// Cell style indexes, matching cellXfs in XLSX_STYLES.
const ST = { text: 0, header: 1, peso: 2, totalLabel: 3, totalPeso: 4, title: 5, wrap: 6, note: 7, bold: 8 };

const XLSX_STYLES = `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;₱&quot;#,##0"/></numFmts>
<fonts count="4">
<font><sz val="11"/><color rgb="FF16213A"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FF16213A"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="16"/><color rgb="FF22409A"/><name val="Calibri"/><family val="2"/></font>
<font><i/><sz val="10"/><color rgb="FF4A5468"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="3">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE9EEF9"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top style="thin"><color rgb="FF16213A"/></top><bottom/><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="9">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/>
<xf numFmtId="164" fontId="1" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function colName(index) {
  let n = index + 1;
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function cellXml(cell, ref) {
  if (cell === null || cell === undefined || cell === '') return '';
  const c = typeof cell === 'object' ? cell : { v: cell };
  if (c.v === '' && !c.f) return '';
  const s = c.s ? ` s="${c.s}"` : '';
  if (c.f) return `<c r="${ref}"${s}><f>${x(c.f)}</f>${typeof c.v === 'number' ? `<v>${r2(c.v)}</v>` : ''}</c>`;
  if (typeof c.v === 'number' && Number.isFinite(c.v)) return `<c r="${ref}"${s}><v>${r2(c.v)}</v></c>`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${x(c.v)}</t></is></c>`;
}

function sheetXml(sheet, selected) {
  const width = Math.max(1, ...sheet.rows.map((row) => row.length));
  const height = Math.max(1, sheet.rows.length);
  const freeze = sheet.freeze
    ? `<pane ySplit="${sheet.freeze}" topLeftCell="A${sheet.freeze + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${sheet.freeze + 1}" sqref="A${sheet.freeze + 1}"/>`
    : '';
  const cols = sheet.widths
    ? `<cols>${sheet.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
    : '';
  const rows = sheet.rows.map((row, ri) => {
    const cells = row.map((cell, ci) => cellXml(cell, `${colName(ci)}${ri + 1}`)).join('');
    return cells ? `<row r="${ri + 1}">${cells}</row>` : '';
  }).join('');
  return `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${DOC_RELS}">`
    + `<dimension ref="A1:${colName(width - 1)}${height}"/>`
    + `<sheetViews><sheetView workbookViewId="0"${selected ? ' tabSelected="1"' : ''}>${freeze}</sheetView></sheetViews>`
    + '<sheetFormatPr defaultRowHeight="15"/>'
    + cols
    + `<sheetData>${rows}</sheetData>`
    + '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>'
    + '</worksheet>';
}

export function xlsxPackage(sheets, date) {
  const files = [
    {
      name: '[Content_Types].xml',
      data: `${XML}<Types xmlns="${CONTENT_TYPES}">`
        + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        + '<Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        + sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
        + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        + '</Types>',
    },
    {
      name: '_rels/.rels',
      data: `${XML}<Relationships xmlns="${PKG_RELS}"><Relationship Id="rId1" Type="${DOC_RELS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    },
    {
      name: 'xl/workbook.xml',
      data: `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${DOC_RELS}">`
        + '<bookViews><workbookView activeTab="0"/></bookViews>'
        + `<sheets>${sheets.map((sh, i) => `<sheet name="${x(sh.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>`
        + '<calcPr calcId="191029" fullCalcOnLoad="1"/>'
        + '</workbook>',
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data: `${XML}<Relationships xmlns="${PKG_RELS}">`
        + sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${DOC_RELS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')
        + `<Relationship Id="rId${sheets.length + 1}" Type="${DOC_RELS}/styles" Target="styles.xml"/>`
        + '</Relationships>',
    },
    { name: 'xl/styles.xml', data: XLSX_STYLES },
    ...sheets.map((sh, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(sh, i === 0) })),
  ];
  return zip(files, date);
}

export function buildWorkbook(settings, slots, checked, date = new Date()) {
  const d = planData(settings, slots, checked, date);
  const { s, list } = d;
  const left = s.budget - list.total;
  const h = (v) => ({ v, s: ST.header });
  const b = (v) => ({ v, s: ST.bold });
  const peso = (v) => ({ v: r2(v), s: ST.peso });

  const summary = {
    name: 'Summary',
    widths: [28, 36],
    rows: [
      [{ v: 'Hapag meal plan', s: ST.title }],
      [{ v: `Made on ${d.dateText}`, s: ST.note }],
      [],
      [b('People eating'), s.people],
      [b('Meals each day'), cap(d.mealsLabel)],
      [b(d.split ? 'Stores' : 'Store'), d.where],
      [b('Weekly budget'), peso(s.budget)],
      [b('Shopping total'), peso(list.total)],
      [b(left >= 0 ? 'Left in your budget' : 'Over your budget'), peso(Math.abs(left))],
      [b('About per person a day'), peso(list.total / s.people / 7)],
      [b('Food left after the week'), peso(list.leftover)],
      [],
      [{ v: 'Prices are estimates in Philippine pesos. They change by season and location.', s: ST.note }],
      [{ v: 'Meal costs count only what each dish uses. The shopping total is what you pay for whole packs.', s: ST.note }],
    ],
  };

  const planRows = d.meals.map((m) => [m.day, m.meal, m.recipe.name, m.recipe.local, m.recipe.time, peso(m.cost)]);
  const planSum = d.meals.reduce((a, m) => a + m.cost, 0);
  const mealPlan = {
    name: 'Meal plan',
    widths: [12, 11, 44, 30, 11, 13],
    freeze: 1,
    rows: [
      [h('Day'), h('Meal'), h('Dish'), h('Filipino name'), h('Time (min)'), h('Cost (₱)')],
      ...planRows,
      [{ v: 'Total of meal costs', s: ST.totalLabel }, null, null, null, null, { f: `SUM(F2:F${planRows.length + 1})`, v: planSum, s: ST.totalPeso }],
    ],
  };

  // Shopping at two places adds a "Buy at" column, sorted by store.
  const shopOrder = d.split ? P.shopStores(s).flatMap((id) => d.toBuy.filter((i) => i.store === id)) : d.toBuy;
  const buyRows = shopOrder.map((i) => [i.catName, INGREDIENTS[i.id].name, i.buy, peso(i.cost), d.checked.has(i.id) ? '✓' : null, ...(d.split ? [P.getStore(i.store).name] : [])]);
  const shopping = {
    name: 'Shopping list',
    widths: d.split ? [27, 42, 30, 13, 9, 24] : [27, 42, 30, 13, 9],
    freeze: 1,
    rows: [
      [h('Section'), h('Item'), h('Buy'), h('Price (₱)'), h('Got it'), ...(d.split ? [h('Buy at')] : [])],
      ...buyRows,
      [null, { v: 'Total', s: ST.totalLabel }, null, { f: `SUM(D2:D${buyRows.length + 1})`, v: list.total, s: ST.totalPeso }],
      ...(d.pantry.length ? [[], [b('From your pantry (not in the total)')], ...d.pantry.map((i) => ['Pantry', INGREDIENTS[i.id].name, `about ${kitchenAmount(i.id, i.qty).main}`])] : []),
    ],
  };

  const recipeRows = [...RECIPES].sort((a, c) => a.name.localeCompare(c.name)).map((r) => {
    const cost = P.recipeCost(r, s.people, s);
    return [r.name, r.local, r.cuisine === 'filipino' ? 'Filipino' : 'International', r.meals.map(mealName).join(', '), PROTEINS[r.protein], r.time, peso(cost.total), peso(cost.perServing), d.uses.get(r.id) || null];
  });
  const recipes = {
    name: 'Recipes',
    widths: [42, 30, 13, 26, 18, 11, 18, 14, 14],
    freeze: 1,
    rows: [
      [h('Dish'), h('Filipino name'), h('Cuisine'), h('Good for'), h('Main ingredient'), h('Time (min)'), h(`Cost for ${plural(s.people, 'person', 'people')} (₱)`), h('Per serving (₱)'), h('Times this week')],
      ...recipeRows,
    ],
  };

  // A last column marks prices the cook typed in themselves (only if there are any).
  const stores = P.shopStores(s);
  const anyMine = Object.keys(INGREDIENTS).some((id) => stores.some((storeId) => P.myPrice(id, storeId)));
  const priceRows = [];
  for (const cat of CATEGORIES) {
    for (const [id, ing] of Object.entries(INGREDIENTS).filter(([, g]) => g.cat === cat.id).sort((a, c) => a[1].name.localeCompare(c[1].name))) {
      const storePrices = stores.map((storeId) => peso(P.packPrice(id, storeId)));
      const mineAt = stores.filter((storeId) => P.myPrice(id, storeId)).map((storeId) => P.getStore(storeId).short);
      priceRows.push([ing.name, cat.name, packLabel(ing), ...storePrices, ...(d.split ? [P.getStore(P.buyAt(id, s)).name] : []), ing.pantry ? 'Yes' : null, ...(anyMine ? [mineAt.length ? `Yes (${mineAt.join(', ')})` : null] : [])]);
    }
  }
  const prices = {
    name: 'Prices',
    widths: [44, 27, 14, ...stores.map(() => 22), ...(d.split ? [24] : []), 14, ...(anyMine ? [20] : [])],
    freeze: 1,
    rows: [
      [h('Ingredient'), h('Section'), h('Pack size'), ...stores.map((id) => h(`Price at ${P.getStore(id).name}`)), ...(d.split ? [h('Cheaper at')] : []), h('Pantry basic'), ...(anyMine ? [h('Your own price')] : [])],
      ...priceRows,
      [],
      [{ v: anyMine ? 'Prices marked “Your own price” are the ones you typed in Hapag. The rest are estimates.' : 'All prices are estimates. Type the prices you see in Hapag’s My prices page.', s: ST.note }],
    ],
  };

  return xlsxPackage([summary, mealPlan, shopping, recipes, prices], date);
}

/* ---------- Word ---------- */

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const INK = '16213A';
const MUTED = '4A5468';
const COBALT = '22409A';
const CONTENT_WIDTH = 10080; // Letter width minus 0.75 in margins, in twentieths of a point

const DOCX_STYLES = `${XML}<w:styles xmlns:w="${W_NS}">
<w:docDefaults>
<w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:color w:val="${INK}"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-PH"/></w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault>
</w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/><w:color w:val="${INK}"/><w:sz w:val="52"/><w:szCs w:val="52"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="${COBALT}"/><w:sz w:val="34"/><w:szCs w:val="34"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="${INK}"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>
<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>
</w:styles>`;

// A run of text. o: { b, i, color, size (pt), font }
function run(text, o = {}) {
  const rPr = [
    o.font ? `<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}" w:cs="${o.font}"/>` : '',
    o.b ? '<w:b/>' : '',
    o.i ? '<w:i/>' : '',
    o.color ? `<w:color w:val="${o.color}"/>` : '',
    o.size ? `<w:sz w:val="${o.size * 2}"/><w:szCs w:val="${o.size * 2}"/>` : '',
  ].join('');
  return `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
}

// A paragraph. o: { style, keepNext, before, after, indent, hanging, align }
function para(runs, o = {}) {
  const spacing = o.before !== undefined || o.after !== undefined
    ? `<w:spacing${o.before !== undefined ? ` w:before="${o.before}"` : ''}${o.after !== undefined ? ` w:after="${o.after}"` : ''}/>`
    : '';
  const ind = o.indent ? `<w:ind w:left="${o.indent}"${o.hanging ? ` w:hanging="${o.hanging}"` : ''}/>` : '';
  const pPr = [
    o.style ? `<w:pStyle w:val="${o.style}"/>` : '',
    o.keepNext ? '<w:keepNext/>' : '',
    spacing,
    ind,
    o.align ? `<w:jc w:val="${o.align}"/>` : '',
  ].join('');
  const content = Array.isArray(runs) ? runs.join('') : runs;
  return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${content}</w:p>`;
}

const pageBreak = () => '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
const tab = () => '<w:r><w:tab/></w:r>';

// rows: [{ header, cells: [{ paras: [paragraph xml], fill }] }]
function table(widths, rows) {
  const border = (side) => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="C5CCD8"/>`;
  const tblPr = `<w:tblPr><w:tblW w:w="${widths.reduce((a, b) => a + b, 0)}" w:type="dxa"/>`
    + `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(border).join('')}</w:tblBorders>`
    + '<w:tblLayout w:type="fixed"/>'
    + '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>'
    + '</w:tblPr>';
  const grid = `<w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
  const trs = rows.map((row) => {
    const tcs = row.cells.map((cell, i) => {
      const fill = cell.fill || (row.header ? 'E9EEF9' : '');
      const tcPr = `<w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ''}<w:vAlign w:val="top"/></w:tcPr>`;
      return `<w:tc>${tcPr}${cell.paras.join('') || '<w:p/>'}</w:tc>`;
    }).join('');
    return `<w:tr><w:trPr><w:cantSplit/>${row.header ? '<w:tblHeader/>' : ''}</w:trPr>${tcs}</w:tr>`;
  }).join('');
  return `<w:tbl>${tblPr}${grid}${trs}</w:tbl>`;
}

const cellText = (text, o = {}) => para([run(text, o)], { after: 0, align: o.align });

export function docxPackage(bodyXml, date) {
  const files = [
    {
      name: '[Content_Types].xml',
      data: `${XML}<Types xmlns="${CONTENT_TYPES}">`
        + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        + '<Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
        + '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
        + '</Types>',
    },
    {
      name: '_rels/.rels',
      data: `${XML}<Relationships xmlns="${PKG_RELS}"><Relationship Id="rId1" Type="${DOC_RELS}/officeDocument" Target="word/document.xml"/></Relationships>`,
    },
    {
      name: 'word/_rels/document.xml.rels',
      data: `${XML}<Relationships xmlns="${PKG_RELS}"><Relationship Id="rId1" Type="${DOC_RELS}/styles" Target="styles.xml"/></Relationships>`,
    },
    { name: 'word/styles.xml', data: DOCX_STYLES },
    {
      name: 'word/document.xml',
      data: `${XML}<w:document xmlns:w="${W_NS}"><w:body>${bodyXml}`
        + '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>'
        + '</w:body></w:document>',
    },
  ];
  return zip(files, date);
}

export function buildDocument(settings, slots, checked, date = new Date()) {
  const d = planData(settings, slots, checked, date);
  const { s, list } = d;
  const left = s.budget - list.total;
  const out = [];

  out.push(para([run('Hapag meal plan')], { style: 'Title' }));
  out.push(para([run(`${cap(plural(s.people, 'person', 'people'))}, ${d.mealsLabel} for 7 days. Prices at ${d.where}. Made on ${d.dateText}.`, { color: MUTED })]));
  out.push(para([
    run('Shopping total: ', { b: true }),
    run(`${money(list.total)} of your ${money(s.budget)} budget, ${left >= 0 ? `${money(left)} left` : `${money(-left)} over`}. About ${money(list.total / s.people / 7)} per person a day.`),
  ]));

  // The week
  out.push(para([run('Your week')], { style: 'Heading1' }));
  const weekWidths = [1500, 1200, 5780, 1600];
  const weekRows = [{ header: true, cells: ['Day', 'Meal', 'Dish', 'Cost'].map((t, i) => ({ paras: [cellText(t, { b: true, align: i === 3 ? 'right' : undefined })] })) }];
  d.meals.forEach((m, i) => {
    const firstOfDay = i === 0 || d.meals[i - 1].dayIndex !== m.dayIndex;
    weekRows.push({
      cells: [
        { paras: [cellText(firstOfDay ? m.day : '', { b: true })] },
        { paras: [cellText(m.meal, { color: MUTED })] },
        { paras: [cellText(m.recipe.name, { b: true }), cellText(`${m.recipe.local}, ${m.recipe.time} min`, { color: MUTED, size: 9 })] },
        { paras: [cellText(money(m.cost), { align: 'right' })] },
      ],
    });
  });
  out.push(table(weekWidths, weekRows));
  out.push(para([run('Meal costs count only what each dish uses. The shopping total is what you pay for whole packs.', { color: MUTED, size: 9 })], { before: 80 }));

  // Shopping list: by section, and by store first when shopping at two places.
  out.push(para([run('Shopping list')], { style: 'Heading1' }));
  const shopWidths = [520, 5160, 2900, 1500];
  const sectionTables = (items) => {
    for (const cat of CATEGORIES) {
      const mine = items.filter((i) => i.catId === cat.id);
      if (!mine.length) continue;
      out.push(para([run(cat.name)], { style: 'Heading2' }));
      out.push(table(shopWidths, mine.map((i) => ({
        cells: [
          { paras: [cellText(d.checked.has(i.id) ? '☑' : '☐', { font: 'Segoe UI Symbol' })] },
          { paras: [cellText(INGREDIENTS[i.id].name)] },
          { paras: [cellText(i.buy, { color: MUTED })] },
          { paras: [cellText(money(i.cost), { align: 'right' })] },
        ],
      }))));
    }
  };
  if (d.split) {
    for (const storeId of P.shopStores(s)) {
      const mine = d.toBuy.filter((i) => i.store === storeId);
      if (!mine.length) continue;
      const sub = mine.reduce((a, i) => a + i.cost, 0);
      out.push(para([run(`At ${P.getStore(storeId).name}`, { b: true, size: 14, color: COBALT }), run(`   ${plural(mine.length, 'item', 'items')}, ${money(sub)}`, { color: MUTED })], { before: 280, after: 40, keepNext: true }));
      sectionTables(mine);
    }
  } else {
    sectionTables(d.toBuy);
  }
  out.push(para([run(`Total: ${money(list.total)}`, { b: true, size: 13 })], { before: 200 }));
  if (d.pantry.length) {
    out.push(para([run('From your pantry (not in the total)')], { style: 'Heading2' }));
    for (const i of d.pantry) {
      out.push(para([run(`${INGREDIENTS[i.id].name}: `), run(`about ${kitchenAmount(i.id, i.qty).main}`, { color: MUTED })], { after: 40 }));
    }
  }

  // Recipes for the dishes in this week, in the order they first appear.
  out.push(pageBreak());
  out.push(para([run('Recipes for this week')], { style: 'Heading1' }));
  const seen = new Set();
  for (const m of d.meals) {
    const r = m.recipe;
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    const cost = P.recipeCost(r, s.people, s);
    out.push(para([run(r.name)], { style: 'Heading2' }));
    out.push(para([run(`${r.local}, ${r.time} min. About ${money(cost.total)} for ${plural(s.people, 'person', 'people')} at ${P.storesShort(s)}.`, { color: MUTED })], { keepNext: true }));
    out.push(para([run('Ingredients', { b: true })], { keepNext: true, after: 60 }));
    for (const line of P.recipeLines(r, s.people, s.includeRice)) {
      const amt = kitchenAmount(line.id, line.qty);
      const { name, note } = ingredientLabel(line);
      out.push(para([
        run(`${amt.main}${amt.extra ? ` (${amt.extra})` : ''}`, { b: true }),
        run(`  ${name}${note ? `, ${note}` : ''}`),
      ], { indent: 360, after: 20 }));
    }
    out.push(para([run('Steps', { b: true })], { keepNext: true, before: 120, after: 60 }));
    r.steps.forEach((step, n) => {
      out.push(para([run(`${n + 1}.`, { b: true, color: COBALT }), tab(), run(step)], { indent: 360, hanging: 360, after: 60 }));
    });
    if (s.people !== P.BASE_SERVINGS) {
      out.push(para([run(`Amounts written in the steps, like water, are for ${P.BASE_SERVINGS} servings. Adjust them for ${plural(s.people, 'person', 'people')}.`, { i: true, color: MUTED, size: 9 })]));
    }
  }

  out.push(para([run('Made with Hapag. Prices are estimates in Philippine pesos and change by season and location.', { color: MUTED, size: 9 })], { before: 240 }));
  return docxPackage(out.join(''), date);
}
