#!/usr/bin/env node
/**
 * AntiSocial Drop 001 — apply Gelato product ids + sizes to the products.
 *
 * Run AFTER import-drop-001.mjs, once the Release Matrix is filled in from the
 * Gelato account. Reads the filled CSV and, for each product, builds its size
 * variants and sets its Gelato product id, so it becomes purchasable in the
 * Gelato markets (US/CA/UK/UAE). India (Qikink) is handled separately.
 *
 * The CSV is drop-001-release-matrix.csv with these columns filled:
 *   pdp_slug, colour, FILL_gelato_product_uid, FILL_confirmed_sizes
 * FILL_gelato_product_uid is a Gelato UID with {size} where the size goes,
 *   e.g.  apparel_..._gsi_{size}_gco_white_gpr_4-4
 * FILL_confirmed_sizes is a list like "S / M / L / XL / 2XL".
 * A row with no FILL_gelato_product_uid is skipped (still on hold).
 *
 * USAGE (Node 18+):
 *   DIRECTUS_URL=... DIRECTUS_TOKEN=<admin> node apply-gelato-ids.mjs matrix.csv [--dry]
 */
import { readFileSync } from 'node:fs';

const URL = (process.env.DIRECTUS_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.DIRECTUS_TOKEN || '';
const FILE = process.argv.find((a) => a.endsWith('.csv'));
const DRY = process.argv.includes('--dry');
if (!URL || !TOKEN || !FILE) {
  console.error('Usage: DIRECTUS_URL=.. DIRECTUS_TOKEN=.. node apply-gelato-ids.mjs <matrix.csv> [--dry]');
  process.exit(1);
}
const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` };
async function api(path, init) {
  const res = await fetch(`${URL}${path}`, { ...init, headers: { ...H, ...(init && init.headers) } });
  const t = await res.text(); let b; try { b = t ? JSON.parse(t) : {}; } catch { b = { raw: t }; }
  if (!res.ok) throw new Error(`${res.status} ${b?.errors?.[0]?.message || res.statusText}`);
  return b;
}
// minimal CSV parser (handles quoted fields)
function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
const sizesOf = (s) => (s || '').split(/[\/,]/).map((x) => x.trim()).filter(Boolean);

async function findBySlug(slug) {
  const q = encodeURIComponent(JSON.stringify({ slug: { _eq: slug } }));
  const r = await api(`/items/shop_products?filter=${q}&fields=id&limit=1`);
  return r.data && r.data[0] ? r.data[0].id : null;
}

async function run() {
  const rows = parseCsv(readFileSync(FILE, 'utf8'));
  const head = rows[0].map((h) => h.trim());
  const col = (name) => head.indexOf(name);
  const cSlug = col('pdp_slug'), cColour = col('colour'), cUid = col('FILL_gelato_product_uid'), cSizes = col('FILL_confirmed_sizes');
  if ([cSlug, cColour, cUid, cSizes].some((i) => i < 0)) { console.error('CSV missing required columns.'); process.exit(1); }

  const byProduct = new Map();
  for (const r of rows.slice(1)) {
    const slug = (r[cSlug] || '').trim(); const uid = (r[cUid] || '').trim();
    if (!slug || !uid) continue;
    const colour = (r[cColour] || '').trim();
    const sizes = sizesOf(r[cSizes]);
    const list = byProduct.get(slug) || [];
    for (const size of sizes) list.push({ uid: uid.replace(/\{size\}/gi, size.toLowerCase()), color: colour, size });
    byProduct.set(slug, list);
  }

  console.log(`${byProduct.size} products have Gelato ids to apply.`);
  let done = 0;
  for (const [slug, variants] of byProduct) {
    try {
      const id = await findBySlug(slug);
      if (!id) { console.error(`  no product for slug ${slug}`); continue; }
      const payload = { variants, gelato_product_uid: variants[0].uid };
      if (DRY) { console.log(`would set ${slug}: ${variants.length} variants`); continue; }
      await api(`/items/shop_products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      console.log(`set ${slug}: ${variants.length} variants (${[...new Set(variants.map(v=>v.color))].join(', ')})`);
      done++;
    } catch (e) { console.error(`  FAILED ${slug}: ${e.message}`); }
  }
  if (!DRY) console.log(`\nDone. ${done} products now have sizes + Gelato ids.`);
  console.log('India (Qikink) + INR pricing is a separate step.');
}
run().catch((e) => { console.error(e); process.exit(1); });
