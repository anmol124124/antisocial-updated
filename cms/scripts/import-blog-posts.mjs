#!/usr/bin/env node
/**
 * Adds a folder of blog posts to the CMS (Blog Posts), with their cover pictures.
 *
 *   DIRECTUS_URL=… DIRECTUS_EMAIL=<admin> DIRECTUS_PASSWORD=<password> \
 *   node cms/scripts/import-blog-posts.mjs <folder> [--dry-run]
 *
 * The folder holds posts.json and the pictures it names under files/.
 * Each post keeps the status it has in posts.json ("published" or "draft").
 *
 * Safe to re-run: a post whose slug is already in the CMS is skipped, never
 * changed, so edits made in the CMS since are kept. Run cms:provision first
 * (it adds the Blog Posts fields this needs).
 */

import { readFileSync, existsSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const folder = args.find((a) => !a.startsWith('--'));
const unknown = args.filter((a) => a.startsWith('--') && a !== '--dry-run');
const BASE = (process.env.DIRECTUS_URL || 'http://127.0.0.1:8055').replace(/\/$/, '');
const { DIRECTUS_EMAIL: EMAIL, DIRECTUS_PASSWORD: PASSWORD } = process.env;

if (!folder || unknown.length || !EMAIL || !PASSWORD) {
  console.error('Usage: DIRECTUS_URL=… DIRECTUS_EMAIL=… DIRECTUS_PASSWORD=… node cms/scripts/import-blog-posts.mjs <folder> [--dry-run]');
  process.exit(1);
}

const dir = resolve(folder);
const data = JSON.parse(readFileSync(resolve(dir, 'posts.json'), 'utf8'));
if (data.kind !== 'antisocialtalks-blog-posts' || !Array.isArray(data.posts)) throw new Error(`${dir}/posts.json is not an AntiSocialTalks blog posts file`);

const FIELDS = ['status', 'published_at', 'title', 'slug', 'author', 'category', 'cover_alt', 'cover_note', 'summary', 'body', 'seo_title', 'meta_description', 'sponsor_label', 'sponsor_name', 'sponsor_url'];
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

// Check the whole folder before touching the CMS.
for (const p of data.posts) {
  if (!p.title || !p.slug || !['published', 'draft'].includes(p.status)) throw new Error(`Post "${p.title || '?'}" needs a title, a slug and a status of published or draft`);
  if (p.cover && !existsSync(resolve(dir, 'files', p.cover))) throw new Error(`Missing picture: files/${p.cover}`);
}

let token = '';
async function api(path, { method = 'GET', body, form } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(form ? {} : { 'Content-Type': 'application/json' }) },
    body: form || (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${path.split('?')[0]} → ${res.status} ${json?.errors?.[0]?.message || text.slice(0, 200)}`);
  return json?.data ?? null;
}

const login = await fetch(`${BASE}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: PASSWORD }) });
if (!login.ok) throw new Error(`Sign-in to ${BASE} failed (${login.status}): check DIRECTUS_EMAIL / DIRECTUS_PASSWORD`);
token = (await login.json()).data.access_token;

// The CMS must already have the fields these posts use (added by cms:provision).
const have = new Set((await api('/fields/blog_posts')).map((f) => f.field));
const missing = FIELDS.filter((f) => !have.has(f));
if (missing.length) throw new Error(`Blog Posts is missing fields ${missing.join(', ')}. Run "npm run cms:provision" first.`);

const existing = new Set((await api('/items/blog_posts?fields=slug&limit=-1')).map((r) => r.slug));
let added = 0;
for (const p of data.posts) {
  if (existing.has(p.slug)) {
    console.log(`  skip   ${p.slug} (already in the CMS)`);
    continue;
  }
  if (DRY) {
    console.log(`  would add  ${p.status.padEnd(9)} ${p.published_at.slice(0, 10)}  ${p.slug}`);
    continue;
  }
  let cover = null;
  if (p.cover) {
    const path = resolve(dir, 'files', p.cover);
    const form = new FormData();
    form.append('title', p.cover_alt || p.title);
    form.append('file', new Blob([readFileSync(path)], { type: TYPES[extname(path).toLowerCase()] || 'application/octet-stream' }), basename(path));
    cover = (await api('/files', { method: 'POST', form })).id;
  }
  const row = Object.fromEntries(FIELDS.filter((f) => p[f] != null).map((f) => [f, p[f]]));
  await api('/items/blog_posts', { method: 'POST', body: { ...row, cover_image: cover } });
  console.log(`  added  ${p.status.padEnd(9)} ${p.published_at.slice(0, 10)}  ${p.slug}`);
  added++;
}
console.log(DRY ? '\nDry run: nothing changed.' : `\n${added} post(s) added. The blog shows new published posts within a minute.`);
