# AntiSocial Drop 001 — product setup

One script puts the Drop 001 products into the shop: `setup-drop-001.mjs`.
It is built from the client's **"00 CURRENT HANDOVER | AntiSocial Drop 001"**
(5 Dec 2026) and reads that folder for the photos and print files.

```
DIRECTUS_URL=<cms> DIRECTUS_TOKEN=<admin> SITE_URL=https://antisocialtalks.com \
  node setup-drop-001.mjs "<path to 00 CURRENT HANDOVER _ AntiSocial Drop 001>" --dry   # preview
DIRECTUS_URL=<cms> DIRECTUS_TOKEN=<admin> SITE_URL=https://antisocialtalks.com \
  node setup-drop-001.mjs "<path to 00 CURRENT HANDOVER _ AntiSocial Drop 001>"         # apply
```

In one pass it:
- creates/updates the **24 product pages (44 colour variants)** from the Master
  Product Catalogue: titles (asterisk spelling), descriptions, per-colour
  details, specs, prices (USD + INR)
- uploads the **5 gallery images per colour (220)** and the **front + back print
  files** per colour, and links them (print files via `SITE_URL/api/assets/<id>`
  so Gelato can download them)
- adds the size variants + Gelato ids (US/CA/UK/UAE) and the Qikink config (India)
- sets earlier Drop 001 pages that are no longer in the assortment (Unedited,
  Outline, Stack, the old uncensored URLs) to **draft**

Needs Node 18+. Never deletes anything; safe to re-run (products match on slug,
unchanged files are reused). Keep `NEXT_PUBLIC_SHOP_OPEN=false` until launch.

`apply-gelato-ids.mjs` (CSV-driven) is kept for re-mapping Gelato ids from
`drop-001-release-matrix.csv` (the older 49-row matrix, reference only).

See `DROP-001-PRODUCTION-RUNBOOK.md` for the production handover.
