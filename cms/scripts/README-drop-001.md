# AntiSocial Drop 001 — product setup

One script puts the Drop 001 products into the shop: `setup-drop-001.mjs`.
It needs Node 18+, `DIRECTUS_URL` and an admin `DIRECTUS_TOKEN`, never deletes
anything, and is safe to re-run (matches products on slug). Add `--dry` to
preview without writing.

```
DIRECTUS_URL=https://cms.antisocialtalks.com DIRECTUS_TOKEN=<admin> node setup-drop-001.mjs --dry   # preview
DIRECTUS_URL=https://cms.antisocialtalks.com DIRECTUS_TOKEN=<admin> node setup-drop-001.mjs         # apply
```

In one pass it creates/updates the 29 product pages with copy, colourways,
specs and prices (USD + INR), and for the 26 buyable ones adds the size
variants + Gelato product id (US/CA/UK/UAE) and the Qikink config (India).
The confirmed Gelato ids are embedded (fetched from the Gelato catalogue).

The 3 blank-hold items — outline-tee (pocket tee), stack-tee, stack-hoodie
(navy; Gelato has no navy hoodie) — get a page but no sizes, so they can't be
bought until the client confirms a blank.

Keep `NEXT_PUBLIC_SHOP_OPEN=false` ("Coming Soon") until launch.

## Re-map from the Release Matrix (optional)
`apply-gelato-ids.mjs` (CSV-driven) is kept for re-mapping Gelato ids from a
filled `drop-001-release-matrix.csv`:
```
DIRECTUS_URL=.. DIRECTUS_TOKEN=<admin> node apply-gelato-ids.mjs drop-001-release-matrix.csv --dry
```

## Still pending (needs others)
- Photos: requested from the client (changed colours + unphotographed products).
- Blank for the 3 hold items (outline-tee, stack-tee, stack-hoodie).
- Physical sample approval, then set NEXT_PUBLIC_SHOP_OPEN=true to go live.

See `DROP-001-PRODUCTION-RUNBOOK.md` for the production handover.
