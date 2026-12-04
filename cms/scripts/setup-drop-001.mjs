#!/usr/bin/env node
/**
 * AntiSocial Drop 001 — one-step setup for Directus (shop_products).
 *
 * For each of the 29 Drop 001 products it creates (or updates) the product page
 * with its copy, colours, specs and prices (USD + INR), plus everything that
 * makes it buyable:
 *   - size variants + Gelato product ids  -> US / CA / UK / UAE
 *   - Qikink config + INR price           -> India
 *
 * The 3 blank-hold items (outline-tee, stack-tee, stack-hoodie) get a page but
 * no variants, so they cannot be bought until a blank is confirmed.
 *
 * Safe to re-run: matches products on slug and updates in place. Never deletes
 * and never touches products outside Drop 001.
 *
 * Needs DIRECTUS_URL and an admin DIRECTUS_TOKEN. Add --dry to preview without
 * writing anything. Keep NEXT_PUBLIC_SHOP_OPEN=false until launch.
 */

const URL = (process.env.DIRECTUS_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.DIRECTUS_TOKEN || '';
const DRY = process.argv.includes('--dry');

if (!URL || !TOKEN) {
  console.error('Set DIRECTUS_URL and DIRECTUS_TOKEN (admin). See the header of this file.');
  process.exit(1);
}

const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` };

async function api(path, init) {
  const res = await fetch(`${URL}${path}`, { ...init, headers: { ...H, ...(init && init.headers) } });
  const text = await res.text();
  let body; try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
  if (!res.ok) throw new Error(`${res.status} ${body?.errors?.[0]?.message || res.statusText}`);
  return body;
}

async function findBySlug(slug) {
  const q = encodeURIComponent(JSON.stringify({ slug: { _eq: slug } }));
  const r = await api(`/items/shop_products?filter=${q}&fields=id&limit=1`);
  return r.data && r.data[0] ? r.data[0].id : null;
}

// Product pages: copy, colourways, specs, USD + INR prices.
// Underscore-prefixed keys are notes for humans and are not sent to Directus.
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
    },
    "colorways": {
      "Black": {
        "swatch": "#141414"
      }
    },
    "specs": {
      "default": {
        "Fit": "Oversized",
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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
      "INR": 569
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
      "INR": 1399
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

// What makes each product buyable: Gelato size variants + product id, and the
// Qikink (India) config. Empty variants = on blank-hold.
const BUYABLE = [
  {
    "slug": "members-club-tee",
    "garment": "tee",
    "available_colours": [
      "Black",
      "White"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "Black": "Bk",
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "members-club-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "Black",
      "Ecru"
    ],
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
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "unorthodox-tee",
    "garment": "tee",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "unorthodox-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "unfiltered-tee",
    "garment": "tee",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "unfiltered-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "unedited-tee",
    "garment": "tee",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "unedited-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_black_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "outline-tee",
    "garment": "tee",
    "available_colours": [
      "Black"
    ],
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_deep-black_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "a-society-of-hypocrites-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "a-society-of-hypocrites-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "what-a-fucking-privilege-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "what-a-fucking-privilege-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "socially-acceptable-bullshit-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "socially-acceptable-bullshit-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "performative-as-fuck-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "performative-as-fuck-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "the-fucking-irony-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "the-fucking-irony-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "ignorance-must-be-fucking-lovely-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "ignorance-must-be-fucking-lovely-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "everybodys-offended-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "everybodys-offended-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "i-disagree-lets-talk-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "i-disagree-lets-talk-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "antisocial-tee",
    "garment": "tee",
    "available_colours": [
      "White",
      "Navy"
    ],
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
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "S"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_m_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "M"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_l_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "L"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "XL"
      },
      {
        "uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_2xl_gco_french-navy_gpr_4-4_stanley-stella_sttu959",
        "color": "Navy",
        "size": "2XL"
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "antisocial-hoodie",
    "garment": "hoodie",
    "available_colours": [
      "White",
      "Black"
    ],
    "variants": [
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
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_pullover_gcu_unisex_gqa_prm_gsi_s_gco_white_gpr_4-4_as-colour_5161",
    "qikink": {
      "sku_template": "UHd-{color}-{size}",
      "color_codes": {
        "White": "Wh",
        "Black": "Bk"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 10,
          "height": 13.33
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "stack-tee",
    "garment": "tee",
    "available_colours": [
      "White"
    ],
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
      }
    ],
    "gelato_product_uid": "apparel_product_gca_t-shirt_gsc_oversized_gcu_unisex_gqa_organic_gsi_s_gco_white_gpr_4-4_sols_03996",
    "qikink": {
      "sku_template": "MRnHs-{color}-{size}",
      "color_codes": {
        "White": "Wh"
      },
      "sizes": [
        "S",
        "M",
        "L",
        "XL",
        "2XL"
      ],
      "size_codes": {
        "2XL": "XXL"
      },
      "print_type_id": 1,
      "designs": {
        "fr": {
          "width": 11.25,
          "height": 15
        },
        "bk": {
          "width": 11.25,
          "height": 15
        }
      }
    }
  },
  {
    "slug": "stack-hoodie",
    "garment": "hoodie",
    "available_colours": [],
    "variants": [],
    "gelato_product_uid": "",
    "qikink": null
  }
];

function payload(p) {
  const { _hold, _profile, _size_guide, _colours, ...fields } = p;
  // Blank-hold items stay page-only (no sizes, not buyable) until the client
  // confirms the blank: Outline is a pocket tee, Stack has no confirmed blank.
  const b = _hold ? null : BUYABLE.find((d) => d.slug === p.slug);
  if (b && b.variants.length) {
    fields.variants = b.variants;
    fields.gelato_product_uid = b.gelato_product_uid;
    fields.qikink = b.qikink;
  }
  return fields;
}

async function run() {
  const sellable = PRODUCTS.filter((p) => payload(p).variants.length).length;
  console.log(`Directus: ${URL}`);
  console.log(`${PRODUCTS.length} Drop 001 products: ${sellable} buyable, ${PRODUCTS.length - sellable} on blank-hold`);
  if (DRY) console.log('--- DRY RUN: nothing will be written ---');
  console.log('');
  let created = 0, updated = 0, failed = 0;
  for (const p of PRODUCTS) {
    const f = payload(p);
    const info = f.variants.length
      ? `${f.variants.length} sizes [${Object.keys(f.colorways || {}).join(', ')}], USD ${f.prices.USD} / INR ${f.prices.INR}`
      : 'blank-hold: page only, not buyable';
    try {
      const id = await findBySlug(p.slug);
      if (DRY) { console.log(`${id ? 'would update' : 'would create'}: ${p.slug} - ${info}`); continue; }
      if (id) { await api(`/items/shop_products/${id}`, { method: 'PATCH', body: JSON.stringify(f) }); updated++; console.log(`updated: ${p.slug} - ${info}`); }
      else { await api('/items/shop_products', { method: 'POST', body: JSON.stringify(f) }); created++; console.log(`created: ${p.slug} - ${info}`); }
    } catch (e) {
      failed++;
      console.error(`FAILED ${p.slug}: ${e.message}`);
    }
  }
  if (!DRY) console.log(`\nDone. created ${created}, updated ${updated}, failed ${failed}.`);
  console.log('Keep NEXT_PUBLIC_SHOP_OPEN=false until launch.');
  if (failed) process.exit(1);
}

run().catch((e) => { console.error(e); process.exit(1); });
