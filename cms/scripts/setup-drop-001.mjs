#!/usr/bin/env node
/**
 * AntiSocial Drop 001 — one-step setup for Directus (shop_products).
 * Built from the client's "00 CURRENT HANDOVER | AntiSocial Drop 001" (5 Dec 2026),
 * the single source for the live assortment: 44 colour variants on 24 product pages.
 *
 * For each product it creates (or updates) the page with its title, description,
 * collection, product type, colours, per-colour details, specs and prices
 * (USD + INR), uploads the five gallery images (back view first) and the
 * front/back print files of every colour, and adds what
 * makes it buyable:
 *   - size variants + Gelato product ids   -> US / CA / UK / UAE
 *   - Qikink config                         -> India (see QIKINK below)
 *
 * Earlier Drop 001 pages that are no longer in the assortment (Unedited, Outline,
 * Stack, and the old uncensored URLs) are switched to draft if they exist. Nothing
 * is ever deleted, and products outside Drop 001 are never touched.
 *
 * USAGE (Node 18+), with the handover folder downloaded from Google Drive:
 *   DIRECTUS_URL=<the CMS the site reads>  DIRECTUS_TOKEN=<admin token>  \
 *   SITE_URL=https://antisocialtalks.com  \
 *   node setup-drop-001.mjs "<path to 00 CURRENT HANDOVER _ AntiSocial Drop 001>" [--dry]
 *
 * SITE_URL is the public site address: Gelato downloads the print files from
 * <SITE_URL>/api/assets/<file id>. --dry checks every file and lists the changes
 * without writing. Safe to re-run: products match on slug, and a file whose
 * contents are unchanged is reused instead of uploaded again.
 * Keep NEXT_PUBLIC_SHOP_OPEN=false until launch.
 */

import { readFileSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const HANDOVER = args.find((a) => !a.startsWith('--'));
const URL = (process.env.DIRECTUS_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.DIRECTUS_TOKEN || '';
const SITE = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');

if (!HANDOVER || !URL || !TOKEN || !SITE) {
  console.error('Usage: DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> SITE_URL=https://antisocialtalks.com node setup-drop-001.mjs "<handover folder>" [--dry]');
  process.exit(1);
}

/**
 * India (Qikink): the Qikink SKU per garment, "{color}" and "{size}" filled in
 * per order: UOsMRnHs = Unisex Oversized Classic T-Shirt UC22, UOsHd = Unisex
 * TriLayer Comfort Oversized Hoodie UH32 (both Black/White, S-XXL). To move India to
 * another Qikink blank, change the code here and re-run; an empty template turns
 * that garment off for India ("Not available in India").
 */
const QIKINK = {
  tee: { sku_template: 'UOsMRnHs-{color}-{size}', designs: { fr: { width: 11.25, height: 15 }, bk: { width: 11.25, height: 15 } } },
  hoodie: { sku_template: 'UOsHd-{color}-{size}', designs: { fr: { width: 10, height: 13.33 }, bk: { width: 11.25, height: 15 } } },
};
const QIKINK_COLOUR_CODES = { Black: 'Bk', White: 'Wh' }; // Qikink has no ecru: the ecru hoodie stays Gelato-only.

/** Earlier Drop 001 slugs that the 5 Dec handover removed or renamed: set to draft if present. */
const RETIRED_SLUGS = [
  'unedited-tee', 'unedited-hoodie', 'outline-tee', 'stack-tee', 'stack-hoodie',
  'what-a-fucking-privilege-tee', 'what-a-fucking-privilege-hoodie',
  'socially-acceptable-bullshit-tee', 'socially-acceptable-bullshit-hoodie',
  'performative-as-fuck-tee', 'performative-as-fuck-hoodie',
  'the-fucking-irony-tee', 'the-fucking-irony-hoodie',
  'ignorance-must-be-fucking-lovely-tee', 'ignorance-must-be-fucking-lovely-hoodie',
];

const H = { Authorization: `Bearer ${TOKEN}` };
async function api(path, init = {}) {
  const headers = init.raw ? H : { ...H, 'Content-Type': 'application/json' };
  const res = await fetch(`${URL}${path}`, { ...init, body: init.raw || init.body, headers });
  const text = await res.text();
  let body; try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
  if (!res.ok) throw new Error(`${res.status} ${body?.errors?.[0]?.message || res.statusText}`);
  return body;
}
const q = (o) => encodeURIComponent(JSON.stringify(o));
async function findBySlug(slug) {
  const r = await api(`/items/shop_products?filter=${q({ slug: { _eq: slug } })}&fields=id,status&limit=1`);
  return r.data && r.data[0] ? r.data[0] : null;
}

const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
const uploaded = new Map();
let fresh = 0, reused = 0;
/** Upload once; the title carries a fingerprint of the contents, so a re-run reuses unchanged files. */
async function upload(rel, label) {
  if (uploaded.has(rel)) return uploaded.get(rel);
  const bytes = readFileSync(join(HANDOVER, rel));
  const title = `${label} [${createHash('sha1').update(bytes).digest('hex').slice(0, 10)}]`;
  const found = (await api(`/files?filter=${q({ title: { _eq: title } })}&fields=id&limit=1`)).data?.[0];
  let id;
  if (found) { id = found.id; reused++; }
  else {
    const form = new FormData();
    form.append('title', title);
    form.append('file', new Blob([bytes], { type: TYPES[extname(rel).toLowerCase()] || 'application/octet-stream' }), basename(rel));
    id = (await api('/files', { method: 'POST', raw: form })).data.id;
    fresh++;
  }
  uploaded.set(rel, id);
  return id;
}

// The 24 product pages from the Master Product Catalogue ("Active Products"),
// with gallery and print-file paths relative to the handover folder.
const PRODUCTS = [
 {
  "slug": "members-club-tee",
  "title": "Members Club Tee",
  "collection": "members-club",
  "product_type": "tee",
  "description": "A small club mark in black on white. On the back, the stacked Members Club lettering makes the introduction for you.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small stacked Members Club mark at the wearer’s left chest. Large stacked Members Club lettering on the back.",
    "photo": "01 Members Club/Members Club/members-club-white-tee__02-back__AI-REVIEW.jpg",
    "gallery": [
     "01 Members Club/Members Club/members-club-white-tee__01-front__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-white-tee__03-chest-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-white-tee__04-fabric-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-white-tee__05-neckline-detail__AI-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/01 Members Club/members-club-white-tee-front.png",
     "back": "04 Print artwork/01 Members Club/members-club-white-tee-back.png"
    }
   },
   "Black": {
    "swatch": "#141414",
    "note": "Black with cream artwork. Small stacked Members Club mark at the wearer’s left chest. Large stacked Members Club lettering on the back.",
    "photo": "01 Members Club/Members Club/members-club-black-tee__02-back__AI-REVIEW.jpg",
    "gallery": [
     "01 Members Club/Members Club/members-club-black-tee__01-front__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-black-tee__03-chest-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-black-tee__04-fabric-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-black-tee__05-neckline-detail__AI-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/01 Members Club/members-club-black-tee-front.png",
     "back": "04 Print artwork/01 Members Club/members-club-black-tee-back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 100,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-members-club-white-tee",
   "AS01-members-club-black-tee"
  ]
 },
 {
  "slug": "members-club-hoodie",
  "title": "Members Club Hoodie",
  "collection": "members-club",
  "product_type": "hoodie",
  "description": "Ecru keeps the front easy to wear. The black Members Club stack takes up the back, where the eye goes as soon as you turn.",
  "status": "published",
  "currency": "USD",
  "price": 64.99,
  "prices": {
   "USD": 64.99,
   "INR": 1399
  },
  "colorways": {
   "Ecru": {
    "swatch": "#D9CEB8",
    "note": "Ecru with black artwork. Small stacked Members Club mark at the wearer’s left chest. Large stacked Members Club lettering on the back.",
    "photo": "01 Members Club/Members Club/members-club-ecru-hoodie__02-back__AI-REVIEW.jpg",
    "gallery": [
     "01 Members Club/Members Club/members-club-ecru-hoodie__01-front__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-ecru-hoodie__03-chest-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-ecru-hoodie__04-fabric-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-ecru-hoodie__05-hood-detail__AI-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/01 Members Club/members-club-ecru-hoodie-front.png",
     "back": "04 Print artwork/01 Members Club/members-club-ecru-hoodie-back.png"
    }
   },
   "Black": {
    "swatch": "#141414",
    "note": "Black with cream artwork. Small stacked Members Club mark at the wearer’s left chest. Large stacked Members Club lettering on the back.",
    "photo": "01 Members Club/Members Club/members-club-black-hoodie__02-back__AI-REVIEW.jpg",
    "gallery": [
     "01 Members Club/Members Club/members-club-black-hoodie__01-front__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-black-hoodie__03-chest-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-black-hoodie__04-fabric-detail__AI-REVIEW.jpg",
     "01 Members Club/Members Club/members-club-black-hoodie__05-hood-detail__AI-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/01 Members Club/members-club-black-hoodie-front.png",
     "back": "04 Print artwork/01 Members Club/members-club-black-hoodie-back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 101,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_ecru_gpr_4-4_as-colour_5161",
    "color": "Ecru",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_ecru_gpr_4-4_as-colour_5161",
    "color": "Ecru",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_ecru_gpr_4-4_as-colour_5161",
    "color": "Ecru",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_ecru_gpr_4-4_as-colour_5161",
    "color": "Ecru",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_ecru_gpr_4-4_as-colour_5161",
    "color": "Ecru",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-members-club-ecru-hoodie",
   "AS01-members-club-black-hoodie"
  ]
 },
 {
  "slug": "unorthodox-tee",
  "title": "Unorthodox Tee",
  "collection": "unscripted-edit",
  "product_type": "tee",
  "description": "A narrow UNORTHODOX chest mark barely breaks the black. Turn around and the same word takes over in condensed capitals.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small UNORTHODOX mark with Anti Social at the wearer’s left chest. Condensed UNORTHODOX statement with Anti Social beneath on the back.",
    "photo": "02 The Unscripted Edit/Unorthodox/unorthodox-black-tee--02-back-model--AI-REVIEW.jpg",
    "gallery": [
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-tee--01-front-model--AI-REVIEW.jpg",
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-tee--03-chest-artwork--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-tee--04-fabric-detail--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-tee--05-neckline-detail--AI-CROP-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/02 The Unscripted Edit/unorthodox-black-tee-front.png",
     "back": "04 Print artwork/02 The Unscripted Edit/unorthodox-black-tee-back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 102,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-unorthodox-black-tee"
  ]
 },
 {
  "slug": "unorthodox-hoodie",
  "title": "Unorthodox Hoodie",
  "collection": "unscripted-edit",
  "product_type": "hoodie",
  "description": "A layer for doing things your own way. UNORTHODOX runs across the black back, with Anti Social set neatly underneath.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small UNORTHODOX mark with Anti Social at the wearer’s left chest. Condensed UNORTHODOX statement with Anti Social beneath on the back.",
    "photo": "02 The Unscripted Edit/Unorthodox/unorthodox-black-hoodie--02-back-model--AI-REVIEW.jpg",
    "gallery": [
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-hoodie--01-front-model--AI-REVIEW.jpg",
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-hoodie--03-chest-artwork--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-hoodie--04-fabric-detail--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unorthodox/unorthodox-black-hoodie--05-hood-detail--AI-CROP-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/02 The Unscripted Edit/unorthodox-black-hoodie-front.png",
     "back": "04 Print artwork/02 The Unscripted Edit/unorthodox-black-hoodie-back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 103,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-unorthodox-black-hoodie"
  ]
 },
 {
  "slug": "unfiltered-tee",
  "title": "Unfiltered Tee",
  "collection": "unscripted-edit",
  "product_type": "tee",
  "description": "Black and white, with nothing softened. A small UNFILTERED mark sits up front, then gets the full line across the back.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small UNFILTERED mark with Anti Social at the wearer’s left chest. Condensed UNFILTERED statement with Anti Social beneath on the back.",
    "photo": "02 The Unscripted Edit/Unfiltered/unfiltered-black-tee--02-back-model--AI-REVIEW.jpg",
    "gallery": [
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-tee--01-front-model--AI-REVIEW.jpg",
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-tee--03-chest-artwork--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-tee--04-fabric-detail--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-tee--05-neckline-detail--AI-CROP-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/02 The Unscripted Edit/unfiltered-black-tee-front.png",
     "back": "04 Print artwork/02 The Unscripted Edit/unfiltered-black-tee-back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 104,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-unfiltered-black-tee"
  ]
 },
 {
  "slug": "unfiltered-hoodie",
  "title": "Unfiltered Hoodie",
  "collection": "unscripted-edit",
  "product_type": "hoodie",
  "description": "UNFILTERED belongs on the back of a hoodie you can pull on without thinking. A smaller white mark stays at the chest.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small UNFILTERED mark with Anti Social at the wearer’s left chest. Condensed UNFILTERED statement with Anti Social beneath on the back.",
    "photo": "02 The Unscripted Edit/Unfiltered/unfiltered-black-hoodie--02-back-model--AI-REVIEW.jpg",
    "gallery": [
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-hoodie--01-front-model--AI-REVIEW.jpg",
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-hoodie--03-chest-artwork--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-hoodie--04-fabric-detail--AI-CROP-REVIEW.jpg",
     "02 The Unscripted Edit/Unfiltered/unfiltered-black-hoodie--05-hood-detail--AI-CROP-REVIEW.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/02 The Unscripted Edit/unfiltered-black-hoodie-front.png",
     "back": "04 Print artwork/02 The Unscripted Edit/unfiltered-black-hoodie-back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 105,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-unfiltered-black-hoodie"
  ]
 },
 {
  "slug": "antisocial-tee",
  "title": "Antisocial Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "The quietest statement in the collection is one word.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Antisocial” across the back.",
    "photo": "03 Social Commentary/Antisocial/antisocial--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Antisocial/antisocial--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/antisocial--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Antisocial” across the back.",
    "photo": "03 Social Commentary/Antisocial/antisocial--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Antisocial/antisocial--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/antisocial--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 106,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-antisocial-black-tee",
   "AS01-antisocial-white-tee"
  ]
 },
 {
  "slug": "antisocial-hoodie",
  "title": "Antisocial Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "The quietest statement in the collection is one word.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Antisocial” across the back.",
    "photo": "03 Social Commentary/Antisocial/antisocial--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Antisocial/antisocial--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/antisocial-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Antisocial” across the back.",
    "photo": "03 Social Commentary/Antisocial/antisocial--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Antisocial/antisocial--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Antisocial/antisocial--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 107,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-antisocial-black-hoodie",
   "AS01-antisocial-white-hoodie"
  ]
 },
 {
  "slug": "a-society-of-hypocrites-tee",
  "title": "A Society of Hypocrites Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "A small chest mark up front. The observation is on the back.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “A Society of Hypocrites” across the back.",
    "photo": "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/a-society-of-hypocrites--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “A Society of Hypocrites” across the back.",
    "photo": "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/a-society-of-hypocrites--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 108,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-a-society-of-hypocrites-black-tee",
   "AS01-a-society-of-hypocrites-white-tee"
  ]
 },
 {
  "slug": "a-society-of-hypocrites-hoodie",
  "title": "A Society of Hypocrites Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "A small chest mark up front. The observation is on the back.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “A Society of Hypocrites” across the back.",
    "photo": "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/a-society-of-hypocrites-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “A Society of Hypocrites” across the back.",
    "photo": "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/A Society of Hypocrites/a-society-of-hypocrites--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/a-society-of-hypocrites--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 109,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-a-society-of-hypocrites-black-hoodie",
   "AS01-a-society-of-hypocrites-white-hoodie"
  ]
 },
 {
  "slug": "what-a-fcking-privilege-tee",
  "title": "What a F*cking Privilege Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "A pointed observation that does not need a speech.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “What a F*cking Privilege” across the back.",
    "photo": "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/what-a-fcking-privilege--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “What a F*cking Privilege” across the back.",
    "photo": "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/what-a-fcking-privilege--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 110,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-what-a-fcking-privilege-black-tee",
   "AS01-what-a-fcking-privilege-white-tee"
  ]
 },
 {
  "slug": "what-a-fcking-privilege-hoodie",
  "title": "What a F*cking Privilege Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "A pointed observation that does not need a speech.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “What a F*cking Privilege” across the back.",
    "photo": "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/what-a-fcking-privilege-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “What a F*cking Privilege” across the back.",
    "photo": "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/What a F_cking Privilege/what-a-fcking-privilege--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/what-a-fcking-privilege--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 111,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-what-a-fcking-privilege-black-hoodie",
   "AS01-what-a-fcking-privilege-white-hoodie"
  ]
 },
 {
  "slug": "socially-acceptable-bullsht-tee",
  "title": "Socially Acceptable Bullsh*t Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "For the things everyone goes along with and nobody wants to say out loud.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Socially Acceptable Bullsh*t” across the back.",
    "photo": "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/socially-acceptable-bullsht--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Socially Acceptable Bullsh*t” across the back.",
    "photo": "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/socially-acceptable-bullsht--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 112,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-socially-acceptable-bullsht-black-tee",
   "AS01-socially-acceptable-bullsht-white-tee"
  ]
 },
 {
  "slug": "socially-acceptable-bullsht-hoodie",
  "title": "Socially Acceptable Bullsh*t Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "For the things everyone goes along with and nobody wants to say out loud.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Socially Acceptable Bullsh*t” across the back.",
    "photo": "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/socially-acceptable-bullsht-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Socially Acceptable Bullsh*t” across the back.",
    "photo": "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Socially Acceptable Bullsh_t/socially-acceptable-bullsht--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/socially-acceptable-bullsht--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 113,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-socially-acceptable-bullsht-black-hoodie",
   "AS01-socially-acceptable-bullsht-white-hoodie"
  ]
 },
 {
  "slug": "performative-as-fck-tee",
  "title": "Performative as F*ck Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "A back print for anyone who can spot the performance.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Performative as F*ck” across the back.",
    "photo": "03 Social Commentary/Performative as F_ck/performative-as-fck--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/performative-as-fck--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Performative as F*ck” across the back.",
    "photo": "03 Social Commentary/Performative as F_ck/performative-as-fck--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/performative-as-fck--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 114,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-performative-as-fck-black-tee",
   "AS01-performative-as-fck-white-tee"
  ]
 },
 {
  "slug": "performative-as-fck-hoodie",
  "title": "Performative as F*ck Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "A back print for anyone who can spot the performance.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Performative as F*ck” across the back.",
    "photo": "03 Social Commentary/Performative as F_ck/performative-as-fck--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/performative-as-fck-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Performative as F*ck” across the back.",
    "photo": "03 Social Commentary/Performative as F_ck/performative-as-fck--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Performative as F_ck/performative-as-fck--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/performative-as-fck--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 115,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-performative-as-fck-black-hoodie",
   "AS01-performative-as-fck-white-hoodie"
  ]
 },
 {
  "slug": "the-fcking-irony-tee",
  "title": "The F*cking Irony Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "The joke is better when you do not have to explain it.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “The F*cking Irony” across the back.",
    "photo": "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/the-fcking-irony--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “The F*cking Irony” across the back.",
    "photo": "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/the-fcking-irony--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 116,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-the-fcking-irony-black-tee",
   "AS01-the-fcking-irony-white-tee"
  ]
 },
 {
  "slug": "the-fcking-irony-hoodie",
  "title": "The F*cking Irony Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "The joke is better when you do not have to explain it.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “The F*cking Irony” across the back.",
    "photo": "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/the-fcking-irony-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “The F*cking Irony” across the back.",
    "photo": "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/The F_cking Irony/the-fcking-irony--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/the-fcking-irony--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 117,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-the-fcking-irony-black-hoodie",
   "AS01-the-fcking-irony-white-hoodie"
  ]
 },
 {
  "slug": "ignorance-must-be-fcking-lovely-tee",
  "title": "Ignorance Must Be F*cking Lovely Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "A dry line about the luxury of looking away.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Ignorance Must Be F*cking Lovely” across the back.",
    "photo": "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/ignorance-must-be-fcking-lovely--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Ignorance Must Be F*cking Lovely” across the back.",
    "photo": "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/ignorance-must-be-fcking-lovely--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 118,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-ignorance-must-be-fcking-lovely-black-tee",
   "AS01-ignorance-must-be-fcking-lovely-white-tee"
  ]
 },
 {
  "slug": "ignorance-must-be-fcking-lovely-hoodie",
  "title": "Ignorance Must Be F*cking Lovely Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "A dry line about the luxury of looking away.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Ignorance Must Be F*cking Lovely” across the back.",
    "photo": "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/ignorance-must-be-fcking-lovely-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Ignorance Must Be F*cking Lovely” across the back.",
    "photo": "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Ignorance Must Be F_cking Lovely/ignorance-must-be-fcking-lovely--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/ignorance-must-be-fcking-lovely--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 119,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-ignorance-must-be-fcking-lovely-black-hoodie",
   "AS01-ignorance-must-be-fcking-lovely-white-hoodie"
  ]
 },
 {
  "slug": "everybodys-offended-tee",
  "title": "Everybody’s Offended Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "A tidy chest mark for a much messier conversation.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Everybody’s Offended” across the back.",
    "photo": "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/everybodys-offended--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Everybody’s Offended” across the back.",
    "photo": "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/everybodys-offended--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 120,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-everybodys-offended-black-tee",
   "AS01-everybodys-offended-white-tee"
  ]
 },
 {
  "slug": "everybodys-offended-hoodie",
  "title": "Everybody’s Offended Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "A tidy chest mark for a much messier conversation.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “Everybody’s Offended” across the back.",
    "photo": "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/everybodys-offended-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “Everybody’s Offended” across the back.",
    "photo": "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/Everybody’s Offended/everybodys-offended--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/everybodys-offended--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 121,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-everybodys-offended-black-hoodie",
   "AS01-everybodys-offended-white-hoodie"
  ]
 },
 {
  "slug": "i-disagree-lets-talk-tee",
  "title": "I Disagree, Let’s Talk Tee",
  "collection": "social-commentary",
  "product_type": "tee",
  "description": "A back print that starts the conversation, not one that shuts it down.",
  "status": "published",
  "currency": "USD",
  "price": 39.99,
  "prices": {
   "USD": 39.99,
   "INR": 569
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “I Disagree, Let’s Talk” across the back.",
    "photo": "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--black-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/i-disagree-lets-talk--black-tee--back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “I Disagree, Let’s Talk” across the back.",
    "photo": "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-tee--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-tee--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-tee--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-tee--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-tee--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-tee--front.png",
     "back": "04 Print artwork/03 Social Commentary/i-disagree-lets-talk--white-tee--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Oversized",
    "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 122,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_deep-black_gpr_4-4_sols_03996",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xxl_gco_white_gpr_4-4_sols_03996",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "tee",
  "skus": [
   "AS01-i-disagree-lets-talk-black-tee",
   "AS01-i-disagree-lets-talk-white-tee"
  ]
 },
 {
  "slug": "i-disagree-lets-talk-hoodie",
  "title": "I Disagree, Let’s Talk Hoodie",
  "collection": "social-commentary",
  "product_type": "hoodie",
  "description": "A back print that starts the conversation, not one that shuts it down.",
  "status": "published",
  "currency": "USD",
  "price": 59.99,
  "prices": {
   "USD": 59.99,
   "INR": 1399
  },
  "colorways": {
   "Black": {
    "swatch": "#141414",
    "note": "Black with white artwork. Small Anti Social mark at the wearer’s left chest. “I Disagree, Let’s Talk” across the back.",
    "photo": "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--black-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/social-commentary-black-hoodie-front.png",
     "back": "04 Print artwork/03 Social Commentary/i-disagree-lets-talk-black-hoodie-back.png"
    }
   },
   "White": {
    "swatch": "#F4F4F2",
    "note": "White with black artwork. Small Anti Social mark at the wearer’s left chest. “I Disagree, Let’s Talk” across the back.",
    "photo": "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-hoodie--02-back-model--AI-DRAFT.jpg",
    "gallery": [
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-hoodie--01-front-model--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-hoodie--03-chest-artwork--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-hoodie--04-fabric-detail--AI-DRAFT.jpg",
     "03 Social Commentary/I Disagree, Let’s Talk/i-disagree-lets-talk--white-hoodie--05-construction-detail--AI-DRAFT.jpg"
    ],
    "print_files": {
     "front": "04 Print artwork/03 Social Commentary/antisocial--white-hoodie--front.png",
     "back": "04 Print artwork/03 Social Commentary/i-disagree-lets-talk--white-hoodie--back.png"
    }
   }
  },
  "specs": {
   "default": {
    "Fit": "Relaxed",
    "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
    "Print": "Printed to order on the front and back (direct to garment)."
   }
  },
  "sort": 123,
  "variants": [
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_black_gpr_4-4_as-colour_5161",
    "color": "Black",
    "size": "2XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "S"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_m_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "M"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_l_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "L"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "XL"
   },
   {
    "uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_2xl_gco_white_gpr_4-4_as-colour_5161",
    "color": "White",
    "size": "2XL"
   }
  ],
  "garment": "hoodie",
  "skus": [
   "AS01-i-disagree-lets-talk-black-hoodie",
   "AS01-i-disagree-lets-talk-white-hoodie"
  ]
 }
];

function qikinkFor(p) {
  const base = QIKINK[p.garment];
  if (!base.sku_template) return null;
  const color_codes = Object.fromEntries(Object.keys(p.colorways).filter((c) => QIKINK_COLOUR_CODES[c]).map((c) => [c, QIKINK_COLOUR_CODES[c]]));
  if (!Object.keys(color_codes).length) return null;
  return { sku_template: base.sku_template, color_codes, sizes: ['S', 'M', 'L', 'XL', '2XL'], size_codes: { '2XL': 'XXL' }, print_type_id: 1, designs: base.designs };
}

async function payload(p) {
  const colorways = {};
  for (const [colour, cw] of Object.entries(p.colorways)) {
    const name = `${p.title} ${colour}`;
    // Main photo = back view; gallery = front, chest, fabric, collar/hood.
    const views = ['front', 'chest detail', 'fabric detail', p.garment === 'hoodie' ? 'hood detail' : 'neckline detail'];
    const photo = DRY ? cw.photo : await upload(cw.photo, `Photo: ${name} back`);
    const gallery = [];
    for (const [i, g] of cw.gallery.entries()) gallery.push(DRY ? g : await upload(g, `Photo: ${name} ${views[i] || i + 2}`));
    const print_files = {};
    for (const [placement, rel] of Object.entries(cw.print_files)) {
      print_files[placement] = DRY ? rel : `${SITE}/api/assets/${await upload(rel, `Print file: ${basename(rel)}`)}`;
    }
    colorways[colour] = { swatch: cw.swatch, note: cw.note, photo, gallery, print_files };
  }
  const first = Object.values(colorways)[0];
  return {
    title: p.title,
    slug: p.slug,
    description: p.description,
    status: p.status,
    currency: p.currency,
    price: p.price,
    prices: p.prices,
    colorways,
    specs: p.specs,
    sort: p.sort,
    collection: p.collection,
    product_type: p.product_type,
    photo: first.photo,
    gallery: first.gallery,
    mockup: null,
    print_files: first.print_files,
    print_file_url: null,
    variants: p.variants,
    gelato_product_uid: p.variants[0].uid,
    qikink: qikinkFor(p),
  };
}

async function run() {
  console.log(`Directus: ${URL}\nSite (print files): ${SITE}\nHandover: ${HANDOVER}`);
  // Every referenced file must be present before anything is written.
  const missing = [];
  for (const p of PRODUCTS) for (const cw of Object.values(p.colorways)) {
    for (const rel of [cw.photo, ...cw.gallery, ...Object.values(cw.print_files)]) if (!existsSync(join(HANDOVER, rel))) missing.push(rel);
  }
  if (missing.length) {
    console.error(`\n${missing.length} file(s) missing from the handover folder, nothing written:\n  ${missing.slice(0, 20).join('\n  ')}`);
    process.exit(1);
  }
  const india = PRODUCTS.filter((p) => qikinkFor(p)).length;
  console.log(`${PRODUCTS.length} products, ${PRODUCTS.reduce((n, p) => n + Object.keys(p.colorways).length, 0)} colour variants; India (Qikink): ${india ? `${india} products` : 'off until the oversized Qikink SKU codes are filled in'}`);
  if (DRY) console.log('--- DRY RUN: nothing will be written ---');
  console.log('');

  let created = 0, updated = 0, failed = 0, retired = 0;
  for (const p of PRODUCTS) {
    const colours = Object.keys(p.colorways).join(', ');
    const info = `[${colours}] ${p.variants.length} sizes, USD ${p.prices.USD} / INR ${p.prices.INR}`;
    try {
      const row = await findBySlug(p.slug);
      if (DRY) { console.log(`${row ? 'would update' : 'would create'}: ${p.slug} ${info}`); continue; }
      const body = JSON.stringify(await payload(p));
      if (row) { await api(`/items/shop_products/${row.id}`, { method: 'PATCH', body }); updated++; console.log(`updated: ${p.slug} ${info}`); }
      else { await api('/items/shop_products', { method: 'POST', body }); created++; console.log(`created: ${p.slug} ${info}`); }
    } catch (e) {
      failed++;
      console.error(`FAILED ${p.slug}: ${e.message}`);
    }
  }
  for (const slug of RETIRED_SLUGS) {
    try {
      const row = await findBySlug(slug);
      if (!row || row.status === 'draft') continue;
      if (DRY) { console.log(`would set to draft (no longer in Drop 001): ${slug}`); continue; }
      await api(`/items/shop_products/${row.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'draft' }) });
      retired++;
      console.log(`set to draft (no longer in Drop 001): ${slug}`);
    } catch (e) {
      failed++;
      console.error(`FAILED retiring ${slug}: ${e.message}`);
    }
  }
  if (!DRY) console.log(`\nDone. created ${created}, updated ${updated}, set to draft ${retired}, failed ${failed}. Files: ${fresh} uploaded, ${reused} reused.`);
  console.log('Keep NEXT_PUBLIC_SHOP_OPEN=false until launch.');
  if (failed) process.exit(1);
}

run().catch((e) => { console.error(e); process.exit(1); });
