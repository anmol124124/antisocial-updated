#!/usr/bin/env node
/**
 * AntiSocial Drop 001 — product importer for Directus (shop_products).
 *
 * Creates/updates the Drop 001 product pages in the shop. Safe to re-run
 * (idempotent: matches on slug). Products are created VISIBLE but NOT
 * purchasable — they have no size variants and no Gelato product id yet, so
 * nobody can buy them until the Gelato mapping is added later. Keep the shop
 * in "Coming Soon" globally with NEXT_PUBLIC_SHOP_OPEN=false until launch.
 *
 * It does NOT touch any existing products, and never deletes anything.
 *
 * USAGE (Node 18+):
 *   DIRECTUS_URL=https://cms.antisocialtalks.com \
 *   DIRECTUS_TOKEN=<admin static token> \
 *   node import-drop-001.mjs            # apply
 *
 *   ...  node import-drop-001.mjs --dry  # preview only, writes nothing
 *
 * The token must belong to a Directus user allowed to create/update
 * shop_products (an admin token is simplest).
 */

const URL = (process.env.DIRECTUS_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.DIRECTUS_TOKEN || '';
const DRY = process.argv.includes('--dry');

if (!URL || !TOKEN) {
  console.error('Set DIRECTUS_URL and DIRECTUS_TOKEN. See the header of this file.');
  process.exit(1);
}

const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` };

async function api(path, init) {
  const res = await fetch(`${URL}${path}`, { ...init, headers: { ...H, ...(init && init.headers) } });
  const text = await res.text();
  let body; try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
  if (!res.ok) {
    const msg = body?.errors?.[0]?.message || res.statusText;
    throw new Error(`${res.status} ${msg}`);
  }
  return body;
}

// The 29 Drop 001 product pages (26 sellable + 3 on blank-hold), with the
// copy, colourways, specs and USD prices from the master catalogue. Gelato
// ids, size variants, India (Qikink) pricing and photos are filled in later.
const PRODUCTS = [
  {
    "slug": "members-club-tee",
    "title": "Members Club Tee",
    "description": "A small club mark in black on cream. On the back, the stacked Members Club lettering makes the introduction for you.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
      },
      "White": {
        "swatch": "#F4F4F2"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "Black",
      "White"
    ]
  },
  {
    "slug": "members-club-hoodie",
    "title": "Members Club Hoodie",
    "description": "Cream keeps the front easy to wear. The black Members Club stack takes up the back, where the eye goes as soon as you turn.",
    "status": "published",
    "currency": "USD",
    "price": 64.99,
    "prices": {
      "USD": 64.99,
      "INR": 1199
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
      },
      "Ecru": {
        "swatch": "#D9CEB8"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "Black",
      "Ecru"
    ]
  },
  {
    "slug": "unorthodox-tee",
    "title": "Unorthodox Tee",
    "description": "A narrow UNORTHODOX chest mark barely breaks the black. Turn around and the same word takes over in condensed capitals.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "unorthodox-hoodie",
    "title": "Unorthodox Hoodie",
    "description": "A layer for doing things your own way. UNORTHODOX runs across the black back, with Anti Social set neatly underneath.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "unfiltered-tee",
    "title": "Unfiltered Tee",
    "description": "Black and white, with nothing softened. A small UNFILTERED mark sits up front, then gets the full line across the back.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "unfiltered-hoodie",
    "title": "Unfiltered Hoodie",
    "description": "UNFILTERED belongs on the back of a hoodie you can pull on without thinking. A smaller white mark stays at the chest.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "unedited-tee",
    "title": "Unedited Tee",
    "description": "A black tee with an editor’s favourite word turned on its head. UNEDITED is small at the chest and given a full line across the back.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "unedited-hoodie",
    "title": "Unedited Hoodie",
    "description": "UNEDITED in white on black. The front gives little away until the lettering takes over the back.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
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
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "outline-tee",
    "title": "Unorthodox Pocket Tee",
    "description": "Light text on black, with a quiet chest mark and UNORTHODOX across the back.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "Internal hold: no customer fabric or care claims until the exact pocket tee and print process are documented.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 108,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": true,
    "_profile": "T-POCKET",
    "_size_guide": "SG-OUTLINE-HOLD",
    "_colours": [
      "Black"
    ]
  },
  {
    "slug": "a-society-of-hypocrites-tee",
    "title": "A Society of Hypocrites Tee",
    "description": "From the front, a navy signature on white. On the back, A Society of Hypocrites reads like the headline someone was too polite to print.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 109,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "a-society-of-hypocrites-hoodie",
    "title": "A Society of Hypocrites Hoodie",
    "description": "A white pullover with a shade of dry humour. The navy A Society of Hypocrites graphic sits on the back beneath the hood line.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 110,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "what-a-fucking-privilege-tee",
    "title": "What a fucking privilege Tee",
    "description": "The bluntest line in the cleanest colourway. What a fucking privilege sits in navy italics on the back of a white tee.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 111,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "what-a-fucking-privilege-hoodie",
    "title": "What a fucking privilege Hoodie",
    "description": "A white layer with a phrase that doesn’t need explaining. Navy lettering carries What a fucking privilege on the back.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 112,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "socially-acceptable-bullshit-tee",
    "title": "Socially acceptable bullshit Tee",
    "description": "The sort of thing usually said under your breath. Socially acceptable bullshit is set in navy italics on the back of a white tee.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 113,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "socially-acceptable-bullshit-hoodie",
    "title": "Socially acceptable bullshit Hoodie",
    "description": "The front looks perfectly presentable. Turn the white hoodie around and Socially acceptable bullshit is printed across the back in navy.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 114,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "performative-as-fuck-tee",
    "title": "Performative as fuck Tee",
    "description": "Clean white, navy italics and a well-earned side-eye. Performative as fuck takes the back while the chest stays understated.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 115,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "performative-as-fuck-hoodie",
    "title": "Performative as fuck Hoodie",
    "description": "Understated from the front, less patient from the back. Navy Performative as fuck lettering breaks the white of the pullover.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 116,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "the-fucking-irony-tee",
    "title": "The fucking irony Tee",
    "description": "The irony is that the white tee looks so well behaved. The line on the back, set in navy, is less restrained.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 117,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "the-fucking-irony-hoodie",
    "title": "The fucking irony Hoodie",
    "description": "The white pullover saves its punchline for the back. Navy italic lettering sets off The fucking irony.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 118,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "ignorance-must-be-fucking-lovely-tee",
    "title": "Ignorance must be fucking lovely Tee",
    "description": "Navy italics give a long line room to land. Ignorance must be fucking lovely reads across the white back, with a small signature up front.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 119,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "ignorance-must-be-fucking-lovely-hoodie",
    "title": "Ignorance must be fucking lovely Hoodie",
    "description": "There’s nothing coy about the line on the back of this white hoodie. The navy type does the talking.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 120,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "everybodys-offended-tee",
    "title": "Everybody’s offended Tee",
    "description": "Everybody’s offended gets navy italics and a white ground. There’s no need to add a second line to the argument.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 121,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "everybodys-offended-hoodie",
    "title": "Everybody’s offended Hoodie",
    "description": "A small navy signature on the front of a white hoodie. Everybody’s offended takes its turn on the back.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 122,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "i-disagree-lets-talk-tee",
    "title": "I disagree, let’s talk Tee",
    "description": "Start with a difference of opinion. The white tee carries I disagree, let’s talk in navy, in a layout that keeps the invitation on the back.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 123,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "i-disagree-lets-talk-hoodie",
    "title": "I disagree, let’s talk Hoodie",
    "description": "The white pullover sets the invitation in navy on the back. It’s the one line in the collection that asks for a reply.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 124,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "antisocial-tee",
    "title": "antisocial Tee",
    "description": "A white tee that gets to the point in one lowercase word. The navy antisocial back print keeps the rest unspoken.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 125,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White",
      "Navy"
    ]
  },
  {
    "slug": "antisocial-hoodie",
    "title": "antisocial Hoodie",
    "description": "The white hoodie pairs a small navy chest signature with lowercase antisocial across the back. Nothing more needs saying.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      },
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 126,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": false,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "White",
      "Black"
    ]
  },
  {
    "slug": "stack-tee",
    "title": "A Society of Hypocrites Tee | Alternate Layout",
    "description": "Navy on white. A small mark sits at the chest; A Society of Hypocrites is stacked on the back.",
    "status": "published",
    "currency": "USD",
    "price": 39.99,
    "prices": {
      "USD": 39.99,
      "INR": 459
    },
    "colorways": {
      "White": {
        "swatch": "#F4F4F2"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
        "Fabric & Care": "50% cotton, 50% recycled cotton. 220 GSM jersey. Wash inside out at 30°C or below with similar colours. Do not bleach, tumble dry or dry clean. If needed, iron cool on the reverse, away from the artwork.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 127,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": true,
    "_profile": "T-03996",
    "_size_guide": "SG-03996",
    "_colours": [
      "White"
    ]
  },
  {
    "slug": "stack-hoodie",
    "title": "A Society of Hypocrites Hoodie | Alternate Layout",
    "description": "White on navy. The stacked back graphic makes the statement, with Anti Social kept small at the chest.",
    "status": "published",
    "currency": "USD",
    "price": 59.99,
    "prices": {
      "USD": 59.99,
      "INR": 1199
    },
    "colorways": {
      "Navy": {
        "swatch": "#1B2A4A"
      }
    },
    "specs": {
      "default": {
        "Fit": "Relaxed",
        "Fabric & Care": "80% cotton, 20% recycled polyester fleece with a cotton face. 320 GSM. Machine wash cold with similar colours, inside out. Line dry in shade. Do not bleach, tumble dry, dry clean or iron the printed garment.",
        "Print": "Printed to order on the front and back (direct to garment)."
      }
    },
    "sort": 128,
    "gelato_product_uid": "",
    "variants": [],
    "qikink": null,
    "_hold": true,
    "_profile": "H-5161",
    "_size_guide": "SG-5161",
    "_colours": [
      "Navy"
    ]
  }
];

function payload(p) {
  // underscore-prefixed keys are notes for humans, not sent to Directus.
  const { _hold, _profile, _size_guide, _colours, ...fields } = p;
  return fields;
}

async function findBySlug(slug) {
  const q = encodeURIComponent(JSON.stringify({ slug: { _eq: slug } }));
  const r = await api(`/items/shop_products?filter=${q}&fields=id&limit=1`);
  return r.data && r.data[0] ? r.data[0].id : null;
}

async function run() {
  console.log(`Directus: ${URL}`);
  console.log(`${PRODUCTS.length} Drop 001 products (${PRODUCTS.filter(p=>!p._hold).length} sellable, ${PRODUCTS.filter(p=>p._hold).length} on blank-hold)`);
  console.log(DRY ? '--- DRY RUN: nothing will be written ---\n' : '');
  let created = 0, updated = 0;
  for (const p of PRODUCTS) {
    const hold = p._hold ? '  [blank-hold: no confirmed Gelato blank yet]' : '';
    try {
      const id = await findBySlug(p.slug);
      if (DRY) { console.log(`${id ? 'would update' : 'would create'}: ${p.slug}${hold}`); continue; }
      if (id) { await api(`/items/shop_products/${id}`, { method: 'PATCH', body: JSON.stringify(payload(p)) }); updated++; console.log(`updated: ${p.slug}${hold}`); }
      else { await api(`/items/shop_products`, { method: 'POST', body: JSON.stringify(payload(p)) }); created++; console.log(`created: ${p.slug}${hold}`); }
    } catch (e) {
      console.error(`FAILED ${p.slug}: ${e.message}`);
    }
  }
  if (!DRY) console.log(`\nDone. created ${created}, updated ${updated}.`);
  console.log('\nNEXT: these show in the shop but cannot be bought (no variants / Gelato id).');
  console.log('Keep NEXT_PUBLIC_SHOP_OPEN=false until launch. Add Gelato ids, sizes, photos and India pricing per the Release Matrix before going live.');
}

run().catch((e) => { console.error(e); process.exit(1); });
