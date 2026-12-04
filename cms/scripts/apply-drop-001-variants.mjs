#!/usr/bin/env node
/**
 * AntiSocial Drop 001 — apply Gelato variants + India (Qikink) config.
 *
 * Run AFTER import-drop-001.mjs. For each product it sets the confirmed Gelato
 * product ids + size variants (so it is buyable in US/CA/UK/UAE) and the
 * Qikink config for India. INR prices are now set in import-drop-001.mjs
 * (tees ₹459, hoodies ₹1199 — ~25-30% margin over Qikink cost), so once this
 * script runs India is priced and buyable too.
 *
 * Idempotent, never deletes. Unavailable colours (Members Club cream, navy
 * hoodies) simply get no variants — left for a later decision.
 *
 * USAGE (Node 18+):
 *   DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> node apply-drop-001-variants.mjs [--dry]
 */
const URL=(process.env.DIRECTUS_URL||'').replace(/\/+$/,'');
const TOKEN=process.env.DIRECTUS_TOKEN||'';
const DRY=process.argv.includes('--dry');
if(!URL||!TOKEN){console.error('Set DIRECTUS_URL and DIRECTUS_TOKEN (admin).');process.exit(1);}
const H={'Content-Type':'application/json',Authorization:`Bearer ${TOKEN}`};
async function api(p,i){const r=await fetch(`${URL}${p}`,{...i,headers:{...H,...(i&&i.headers)}});const t=await r.text();let b;try{b=t?JSON.parse(t):{};}catch{b={raw:t};}if(!r.ok)throw new Error(`${r.status} ${b?.errors?.[0]?.message||r.statusText}`);return b;}
async function findBySlug(slug){const q=encodeURIComponent(JSON.stringify({slug:{_eq:slug}}));const r=await api(`/items/shop_products?filter=${q}&fields=id&limit=1`);return r.data&&r.data[0]?r.data[0].id:null;}

const DATA=[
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

async function run(){
  console.log(`${DATA.length} products; ${DATA.filter(d=>d.variants.length).length} get Gelato variants.`);
  let done=0,hold=0;
  for(const d of DATA){
    if(!d.variants.length){console.log(`skip (on hold, no available colour): ${d.slug}`);hold++;continue;}
    try{
      const id=await findBySlug(d.slug);
      if(!id){console.error(`  no product for ${d.slug} (run import first)`);continue;}
      const payload={variants:d.variants,gelato_product_uid:d.gelato_product_uid,qikink:d.qikink};
      if(DRY){console.log(`would set ${d.slug}: ${d.variants.length} variants [${d.available_colours.join(', ')}], india [${Object.keys((d.qikink||{}).color_codes||{}).join(', ')}]`);continue;}
      await api(`/items/shop_products/${id}`,{method:'PATCH',body:JSON.stringify(payload)});
      console.log(`set ${d.slug}: ${d.variants.length} variants [${d.available_colours.join(', ')}]`);
      done++;
    }catch(e){console.error(`  FAILED ${d.slug}: ${e.message}`);}
  }
  if(!DRY)console.log(`\nDone. ${done} products ready for US/CA/UK/UAE; ${hold} left on hold.`);
  console.log('India: Qikink config set, but no INR price yet -> stays "not available in India" until prices are added.');
  console.log('Keep NEXT_PUBLIC_SHOP_OPEN=false until launch.');
}
run().catch(e=>{console.error(e);process.exit(1);});
