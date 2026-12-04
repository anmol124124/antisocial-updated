# Drop 001 — Production Setup Runbook

Everything needed to load the 49-variant Drop 001 merch into the live shop.
Two scripts do the whole job. They only **create/update** products in Directus —
they never delete anything, and re-running them is safe (idempotent).

Branch: **`feature/drop-001-setup`**
Scripts live in: **`cms/scripts/`**

---

## What this sets up

- **29 products** created in Directus `shop_products` (copy, colours, fit, fabric &
  care, size guides, prices) — status `published`.
- **Gelato** product IDs + size variants → buyable in **US / CA / UK / UAE** (USD).
- **Qikink** config + **INR prices** → buyable in **India** (INR).
- Unavailable colours (Members Club cream, the navy hoodies) are already resolved
  to their approved substitutes — nothing to decide at run time.

Nothing goes on sale until the shop is switched open (final step) — products stay
in "Coming Soon" until then.

---

## Prices that get set

| Product group | US / CA / UK / UAE (USD) | India (INR) |
|---|---|---|
| Tees (15) | $39.99 | ₹459 |
| Hoodies (13) | $59.99 | ₹1,199 |
| Members Club Hoodie | $64.99 | ₹1,199 |

INR is pegged to ~25–30% margin over the confirmed Qikink DTG cost
(oversized tee ₹273 front / ~₹330 front+back; oversized hoodie ₹777 front /
~₹850 front+back). All prices are stored as data in Directus and editable any
time from the CMS — no code change needed to adjust them.

---

## What changed from the original handover (important — margins)

- **Tees raised $34.99 → $39.99.** At $34.99 the **UAE black tee** cost more to
  make + ship (~$30.87) than it sold for — a **loss** on every unit, and the
  UK tee margin was very thin too. $39.99 fixes both and keeps a healthy margin
  in all four Gelato markets.
- **India (INR) prices added** (tees ₹459, hoodies ₹1,199) — pegged to ~25–30%
  margin over the confirmed Qikink cost. India was unpriced in the original doc.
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

## Running the two scripts

Both scripts need only `DIRECTUS_URL` (= `https://cms.antisocialtalks.com`) and a
**Directus admin token** (generate one in Directus → your profile → Token).
Run **`import-drop-001.mjs` first, then `apply-drop-001-variants.mjs`** — the
second builds on the first. Both have a `--dry` preview mode and are safe to
re-run (idempotent, never delete).

> Security: the admin token is for running the scripts only — don't put it in the
> site's `.env` or commit it.

---

## Verify

1. In Directus → `shop_products`: 29 Drop 001 items, status `published`, each with
   a `prices` map holding both USD and INR, `variants`, and (per market)
   `gelato_product_uid` / `qikink`.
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

- Scripts are **idempotent** — safe to re-run; they match products by `slug` and
  update in place, never duplicate, never delete.
- `--dry` on either script previews every change without writing.
- All product data (prices, copy, colours) is editable in Directus afterwards.

---

## Still open (not blockers for the run above)

- **Commission %** — confirm the 25–30% band is what you want (INR already set to it).
- **Photos** — confirm the 24 catalogue images + produce the 25 missing.
- **Physical sample** — approve, then flip `NEXT_PUBLIC_SHOP_OPEN=true`.
- *(Optional)* exact INR back-print cost — current prices hold 25–30% on the
  estimate; can be confirmed to the rupee later if wanted.

---

## Files for this drop (all on `feature/drop-001-setup`)

- `import-drop-001.mjs` — creates the products + prices
- `apply-drop-001-variants.mjs` — Gelato variants + Qikink/India config
- `drop-001-gelato-variants.json` — fetched Gelato product UIDs (reference)
- `drop-001-release-matrix.csv` — 49-variant checklist (reference)
- `README-drop-001.md` — background notes
- `DROP-001-PRODUCTION-RUNBOOK.md` — this file
