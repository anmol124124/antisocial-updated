# Drop 001 — Production Setup Runbook

Everything needed to load the 49-variant Drop 001 merch into the live shop.
One script does the whole job: `setup-drop-001.mjs`. It only **creates/updates**
products in Directus — it never deletes anything, and re-running it is safe
(idempotent).

Branch: **`feature/drop-001-setup`**
Script lives in: **`cms/scripts/setup-drop-001.mjs`**

---

## What this sets up

- **29 products** created in Directus `shop_products` (copy, colours, fit, fabric &
  care, size guides, prices) — status `published`.
- **Gelato** product IDs + size variants → buyable in **US / CA / UK / UAE** (USD).
- **Qikink** config + **INR prices** → buyable in **India** (INR).
- Unavailable colours (Members Club cream, the navy hoodies) are already resolved
  to their approved substitutes — nothing to decide at run time.
- **26 buyable + 3 on blank-hold.** Outline Tee, Stack Tee and Stack Hoodie get a
  product page but no sizes (not buyable) until the client confirms their blank —
  Outline is a pocket tee, and Stack has no confirmed blank (Gelato has no navy
  hoodie).

Nothing goes on sale until the shop is switched open (final step) — products stay
in "Coming Soon" until then.

---

## Prices that get set

| Product group | US / CA / UK / UAE (USD) | India (INR) |
|---|---|---|
| Tees (15) | $39.99 | ₹569 |
| Hoodies (13) | $59.99 | ₹1,399 |
| Members Club Hoodie | $64.99 | ₹1,399 |

INR is pegged to ~25–30% margin over the full Qikink cost per order: DTG print
(oversized tee ₹273 front / ~₹330 front+back; oversized hoodie ₹777 front /
~₹850 front+back) + ~5% GST + shipping (₹63.70 per 500 g, air), since India
delivery is free to the customer. All-in: tee ~₹410, hoodie ~₹956–1,020. All prices are stored as data in Directus and editable any
time from the CMS — no code change needed to adjust them.

---

## What changed from the original handover (important — margins)

- **Tees raised $34.99 → $39.99.** At $34.99 the **UAE black tee** cost more to
  make + ship (~$30.87) than it sold for — a **loss** on every unit, and the
  UK tee margin was very thin too. $39.99 fixes both and keeps a healthy margin
  in all four Gelato markets.
- **India (INR) prices added** (tees ₹569, hoodies ₹1,399) — pegged to ~25–30%
  margin over the full Qikink cost incl. GST and shipping (India delivery is
  free to the customer). India was unpriced in the original doc.
- Hoodies unchanged ($59.99 / $64.99 Members Club).

All prices live in Directus and are editable any time without a code change.

---

## New environment variables to add (production site)

India is a **new integration** (Qikink). Add these to the production web app env
so Indian orders can be fulfilled. Get the values from the **Qikink dashboard →
Integrations → Open/Custom API** (use the **live** keys, not sandbox):

| Variable | Value |
|---|---|
| `QIKINK_CLIENT_ID` | from Qikink dashboard (live) |
| `QIKINK_CLIENT_SECRET` | from Qikink dashboard (live) |
| `QIKINK_BASE_URL` | the live Qikink API base (leave empty = defaults to live) |

Gelato (`GELATO_API_KEY`) and Stripe are already in use for the other markets —
no change there.

---

## Running the script

`setup-drop-001.mjs` needs only `DIRECTUS_URL` (= `https://cms.antisocialtalks.com`)
and a **Directus admin token** (generate one in Directus → your profile → Token).
One run creates every product with its prices, sizes, Gelato link and Qikink
(India) config. It has a `--dry` preview mode and is safe to re-run (idempotent,
never deletes). Expected result: `created 29` (or `updated 29` on a re-run).

> Security: the admin token is for running the script only — don't put it in the
> site's `.env` or commit it.

---

## Verify

1. In Directus → `shop_products`: 29 Drop 001 items, status `published`, each with
   a `prices` map holding both USD and INR. The 26 buyable ones also have
   `variants`, `gelato_product_uid` and `qikink`; the 3 blank-hold ones don't.
2. On the site's shop pages: each product shows a price in every market selector
   (US/CA/UK/UAE/India) — no "Not available in …" on the approved colours.
3. Sizes S–2XL selectable; add-to-cart works per market.

---

## Go live (after the physical sample is approved)

Products stay in "Coming Soon" until the shop is switched open. When ready:

- Set **`NEXT_PUBLIC_SHOP_OPEN=true`** in the web app's production env and redeploy.
  (Stripe keys + `PAYMENT_GATEWAY=stripe` must also be set for checkout.)

That one flag turns all markets live at once.

---

## Safety notes

- The script is **idempotent** — safe to re-run; it matches products by `slug` and
  updates in place, never duplicates, never deletes, never touches other products.
- `--dry` previews every change without writing.
- All product data (prices, copy, colours) is editable in Directus afterwards.

---

## Still open (not blockers for the run above)

- **Commission %** — confirm the 25–30% band is what you want (INR already set to it).
- **Photos** — requested from the client (changed colours + unphotographed products).
- **Outline / Stack** — client to confirm the blank before they become buyable.
- **Physical sample** — approve, then flip `NEXT_PUBLIC_SHOP_OPEN=true`.
- *(Optional)* exact INR back-print cost — current prices hold 25–30% on the
  estimate; can be confirmed to the rupee later if wanted.

---

## Files for this drop (all on `feature/drop-001-setup`)

- `setup-drop-001.mjs` — the one script: products, prices, sizes, Gelato + Qikink
- `drop-001-gelato-variants.json` — fetched Gelato product UIDs (reference)
- `drop-001-release-matrix.csv` — 49-variant checklist (reference)
- `README-drop-001.md` — background notes
- `DROP-001-PRODUCTION-RUNBOOK.md` — this file
