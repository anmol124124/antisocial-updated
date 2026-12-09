# Drop 001 — Production Setup Runbook

Loads Drop 001 into the shop from the client's definitive handover
**"00 CURRENT HANDOVER | AntiSocial Drop 001"** (Google Drive, 5 Dec 2026).
One script does the whole job: `cms/scripts/setup-drop-001.mjs` on branch
`feature/drop-001-setup`.

---

## What it sets up

- **24 product pages, 44 colour variants**, status `published`:
  - Members Club Tee (White, Black), Members Club Hoodie (Ecru, Black)
  - Unorthodox and Unfiltered, Tee + Hoodie (Black)
  - 9 Social Commentary designs, Tee + Hoodie, each in Black and White
- Titles, descriptions, per-colour details and specs from the Master Product
  Catalogue (asterisk spelling, e.g. "What a F\*cking Privilege").
- **220 product images** (5 per colour), back view first: back, front, chest,
  fabric, neck/hood. The back carries the statement artwork, so it leads in
  the shop grid.
- **Collection and product type** on each product (Members Club, The
  Unscripted Edit, Social Commentary; tee or hoodie).
- **Front + back print files** per colour, linked for Gelato and Qikink.
- **Gelato** sizes S–2XL → US / CA / UK / UAE (USD). **Qikink** → India (INR).
- Earlier Drop 001 pages no longer in the assortment are set to **draft**:
  Unedited, Outline, Stack, and the 10 old uncensored URLs (5 designs × tee/hoodie).
  Nothing is deleted.

## Prices (unchanged)

| | US / CA / UK / UAE | India |
|---|---|---|
| Tees | $39.99 | ₹569 |
| Hoodies | $59.99 | ₹1,399 |
| Members Club Hoodie | $64.99 | ₹1,399 |

The catalogue's AED figures are the client's earlier recommendation; their note
says Stripe prices were not changed.

## Before running it (once)

The shop's new layout (Merch Changes brief, Dec 2026) adds three product fields:
`collection`, `product_type` and `featured`. Deploy the code from
`feature/shop-collections-hero`, then run the CMS provision script
(`cms/scripts/provision.mjs`; it only adds, never deletes) so they exist before
this script fills them. Products without a collection (the 26 older items)
are The Originals automatically.

## Running it

Needs Node 18+, the handover folder downloaded from Drive onto the machine that
runs it, and:
- `DIRECTUS_URL` — the CMS the live site reads
- `DIRECTUS_TOKEN` — a Directus **admin** token (for this run only; never in the site's env)
- `SITE_URL` — the public site address (Gelato downloads print files from it)

Pass the handover folder path as the argument. `--dry` previews without writing.
Expected: 24 created/updated, old pages set to draft, 276 files uploaded
(0 on a re-run).

## Environment (production site)

Unchanged from the previous handover: `QIKINK_CLIENT_ID` and
`QIKINK_CLIENT_SECRET` (live keys) for India orders; `QIKINK_BASE_URL` empty for live.

## Go live

After sample approval: `NEXT_PUBLIC_SHOP_OPEN=true` (plus Stripe keys and
`PAYMENT_GATEWAY=stripe`), rebuild.

## Open with the client

- Images are AI-assisted staging, mostly ~500 px wide; higher-resolution versions
  are needed for sharp product pages, and the client's note says they shouldn't be
  presented as verified product photos until a sample is approved.
- India blanks (checked in Qikink's SKU list): tees `UOsMRnHs` = Unisex
  Oversized Classic T-Shirt UC22, hoodies `UOsHd` = Unisex TriLayer Comfort
  Oversized Hoodie UH32; both Black/White, S–XXL. The Ecru hoodie is not sold
  in India (Qikink has no ecru).
