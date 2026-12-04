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

## Prerequisites

1. **Node 18+** on the machine running the scripts.
2. The repo checked out on branch `feature/drop-001-setup`.
3. A **Directus admin token** for production (see next section).

---

## Step 1 — Get an admin token (production Directus)

In the production Directus admin panel:

1. Log in as an admin.
2. Go to your **user profile** (bottom-left avatar) → **Token** field →
   **Generate Token** → **Save**.
3. Copy the token.

> Security: this is an admin token. Use it only to run these scripts, from a
> terminal. **Do not** put it in the site's `.env`, commit it, or paste it into
> chat/email. After the run you can delete/regenerate it.

---

## Step 2 — Run the scripts

From the repo root:

```bash
cd cms/scripts

# Production CMS + the admin token from Step 1
export DIRECTUS_URL=https://cms.antisocialtalks.com
export DIRECTUS_TOKEN=<paste-admin-token>

# --- Preview first (writes nothing) ---
node import-drop-001.mjs --dry
node apply-drop-001-variants.mjs --dry

# --- Then apply for real ---
node import-drop-001.mjs            # creates the 29 products + prices
node apply-drop-001-variants.mjs    # adds Gelato variants + Qikink/India config
```

Run **import first, then apply-variants** — the second builds on the first.
Expected output: `created 29` (or `updated 29` on a re-run) from the import, and
a per-product line from apply-variants.

---

## Step 3 — Verify

1. In Directus → `shop_products`: 29 Drop 001 items, status `published`, each with
   a `prices` map holding both USD and INR, `variants`, and (per market)
   `gelato_product_uid` / `qikink`.
2. On the site's shop pages: each product shows a price in every market selector
   (US/CA/UK/UAE/India) — no "Not available in …" on the approved colours.
3. Sizes S–2XL selectable; add-to-cart works per market.

---

## Step 4 — Go live (after the physical sample is approved)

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
