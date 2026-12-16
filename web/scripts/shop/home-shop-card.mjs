#!/usr/bin/env node
/**
 * Point the home page's Shop card ("Explore AntiSocial", CMS collection
 * home_pillars: the card that links into /shop) at a product: title, line,
 * button, link, photo and alt text, from one small JSON file.
 *
 *   node scripts/shop/home-shop-card.mjs ../assets/merch/home-shop-card.json
 *   node scripts/shop/home-shop-card.mjs ../assets/merch/home-shop-card.json --dry   show the change only
 *
 * The photo path is relative to the JSON file; an identical photo already in the
 * CMS is reused. Only that one card changes. Run it in web/ with the same login
 * as add-products.mjs (DIRECTUS_URL, DIRECTUS_EMAIL, DIRECTUS_PASSWORD, from the
 * environment or web/.env.local). To undo, edit the card in the CMS (Home cards).
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname, basename, extname } from 'node:path';
import { createHash } from 'node:crypto';
import { ENV_LOCAL } from '../lib/paths.mjs';

try {
  for (const line of readFileSync(ENV_LOCAL, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {
  /* no .env.local: rely on the environment */
}

const BASE = (process.env.DIRECTUS_URL || 'http://127.0.0.1:8055').replace(/\/$/, '');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('Usage: node scripts/shop/home-shop-card.mjs <home-shop-card.json> [--dry]');
  process.exit(1);
}
const card = JSON.parse(readFileSync(file, 'utf8'));
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

let token = '';
async function api(path, { method = 'GET', body, raw } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(raw ? {} : { 'Content-Type': 'application/json' }) },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${path.split('?')[0]}: ${json?.errors?.[0]?.message || `HTTP ${res.status}`}`);
  return json?.data;
}
const q = (o) => encodeURIComponent(JSON.stringify(o));

try {
  const login = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.DIRECTUS_EMAIL, password: process.env.DIRECTUS_PASSWORD }),
  });
  const lj = await login.json();
  if (!login.ok) throw new Error(`login failed: ${lj?.errors?.[0]?.message || login.status}`);
  token = lj.data.access_token;

  const rows = (await api('/items/home_pillars?fields=id,title,link&sort=sort,id&limit=-1')) || [];
  const row = rows.find((r) => r.link === '/shop' || String(r.link || '').startsWith('/shop'));
  if (!row) throw new Error('no home card links to /shop (CMS: Home cards)');

  let image = null;
  if (card.image) {
    const path = resolve(dirname(file), card.image);
    const bytes = readFileSync(path);
    const title = `Home card: ${card.title} [${createHash('sha1').update(bytes).digest('hex').slice(0, 10)}]`;
    image = (await api(`/files?filter=${q({ title: { _eq: title } })}&fields=id&limit=1`))?.[0]?.id || null;
    if (!image && !DRY) {
      const form = new FormData();
      form.append('title', title);
      form.append('file', new Blob([bytes], { type: TYPES[extname(path).toLowerCase()] || 'application/octet-stream' }), basename(path));
      image = (await api('/files', { method: 'POST', raw: form })).id;
    }
  }

  const patch = {
    title: card.title,
    blurb: card.blurb ?? null,
    cta_label: card.cta_label ?? null,
    link: card.link,
    ...(card.image ? { image } : {}),
    image_alt: card.image_alt ?? null,
    image_position: card.image_position ?? null,
  };
  console.log(`\n  Home card #${row.id} "${row.title}" (${row.link})  ->  "${patch.title}" (${patch.link})${DRY ? '  [dry run, nothing changed]' : ''}`);
  if (!DRY) await api(`/items/home_pillars/${row.id}`, { method: 'PATCH', body: patch });
  console.log('  Done.\n');
} catch (err) {
  console.error(`\n  ${err.message}\n`);
  process.exit(1);
}
