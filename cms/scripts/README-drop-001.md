# AntiSocial Drop 001 — product setup

Three steps to get the 49 Drop 001 variants into the shop. All scripts need
Node 18+, `DIRECTUS_URL` and an admin `DIRECTUS_TOKEN`, and never delete anything.

## 1. Create the products (run once; safe to re-run)
```
DIRECTUS_URL=https://cms.antisocialtalks.com DIRECTUS_TOKEN=<admin> node import-drop-001.mjs --dry   # preview
DIRECTUS_URL=https://cms.antisocialtalks.com DIRECTUS_TOKEN=<admin> node import-drop-001.mjs          # apply
```
Creates 29 product pages (26 sellable + 3 blank-hold) with copy, colourways,
specs and USD prices. They are VISIBLE but NOT buyable yet (no sizes / Gelato
id). Keep `NEXT_PUBLIC_SHOP_OPEN=false` for the global "Coming Soon" state.

## 3. Apply the Gelato ids + sizes + India config
```
DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> node apply-drop-001-variants.mjs --dry
DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> node apply-drop-001-variants.mjs
```
Sets each product's size variants + Gelato id (buyable in US/CA/UK/UAE) and
the Qikink config for India. The 25 confirmed Gelato ids are embedded (fetched
from the Gelato catalogue). India stays "not available" until INR prices are
added to each product's `prices`. The old apply-gelato-ids.mjs (CSV-driven) is
kept for re-mapping from a filled Release Matrix.

## 2. (reference) Map Gelato in the account → fill `drop-001-release-matrix.csv`
For each of the 49 variants, in the Gelato account confirm the exact blank,
colour, size, region, print method and cost, and fill the `FILL_*` columns.
`FILL_gelato_product_uid` is the Gelato UID with `{size}` where the size goes.

## 3b. Re-map from the Release Matrix (optional)
```
DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> node apply-gelato-ids.mjs drop-001-release-matrix.csv --dry
DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> node apply-gelato-ids.mjs drop-001-release-matrix.csv
```
Builds each product's size variants and sets its Gelato id → buyable in
US/CA/UK/UAE. India (Qikink) + INR pricing is a separate step.

## Still pending (needs others)
- India: Qikink mapping + INR prices.
- Photos: the 24 available (confirm "use" vs catalogue's "rejected") + 25 missing.
- 3 blank-hold items: outline-tee, stack-tee, stack-hoodie (no confirmed blank).
- Physical sample approval, then set NEXT_PUBLIC_SHOP_OPEN=true to go live.
