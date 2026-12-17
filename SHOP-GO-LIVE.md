# AntiSocialTalks shop: go-live guide

Everything needed to take the shop from staging to real orders on
antisocialtalks.com. Written 12 Dec 2026 as a handover. It can be followed by
a person, or given to an AI coding agent as the task description.

Repo: `anmol124124/antisocial-updated`, branch **`feature/shop-collections-hero`**
(it includes Drop 001, the shop collections, the ANTISOCIAL Wordmark Tee and Hoodie and the home hero).
More detail: `web/README.md` (payments, order flow) and `cms/README.md`.

**Never commit keys or card details.** Keys go only in the server's
`web/.env.local`. Card numbers are typed directly into the Gelato and Qikink
dashboards and are never stored in a file, the repo or a chat.

---

## 1. Where things stand

| Item | Status |
|---|---|
| Shop code (collections, filters, product pages, cart, Stripe checkout, Gelato + Qikink fulfilment, order emails, order job) | Done, on the branch |
| ANTISOCIAL Wordmark Tee + Hoodie (client handover "00 CURRENT \| ANTISOCIAL Tee + Hoodie", 12 Dec): 1st and 2nd in The Originals, tee on the home page Shop card, the client's photo descriptions | Done, on the branch. Needs the product and home-card steps on each server (section 3). Client: **hold checkout until their print placement and pricing are approved** |
| Gelato API key for the live site | Created 12 Dec ("AntiSocialTalks live site"); the developer has it and will share it securely |
| Gelato payment card | Being added by the client's team (17 Dec). Nothing is printed until a card is added |
| Qikink live API keys | **Pending with Qikink.** 3 Sandbox test orders placed and the live request submitted (16 Dec); approval asked for 17 Dec. Until then India orders go to the Qikink sandbox (keep `QIKINK_BASE_URL=https://sandbox.qikink.com`). The sandbox only accepts a few test SKUs, so the hoodie can only be checked once live keys arrive |
| Qikink wallet | **₹0.** India orders are paid from this prepaid balance |
| Stripe test keys | Received 16 Dec (Canadian account, test mode). Only the secret key (`sk_test_…`) is used; the site uses Stripe's hosted checkout, so the publishable key isn't needed. A test checkout in INR and in USD both opened |
| Stripe live keys | Later, after the test run. **Until then the shop can't take real payments** (test keys only accept test cards) and Gelato orders stay drafts |
| Order emails | Sent **from** `noreply@antisocialtalks.com` by SMTP (login received 12 Dec; host and port: keep the ones already on the server). A copy of every order goes **to** `admin@antisocialtalks.com`. See section 4, step 4 |
| Return / refund / shipping policy | Done, on the branch: the client's text (16 Dec) at `/shipping-returns` ("Shipping, Returns & Refunds"), linked in the footer and the checkout note |

How the shop works: India is priced and paid in INR and printed by Qikink;
the US, Canada, UK and UAE are paid in USD and printed by Gelato. The printer
is only called after Stripe confirms the payment. With Stripe **test** keys,
Gelato orders are created as drafts and Qikink orders go to the Qikink
sandbox, so **nothing is printed or charged** during testing.

---

## 2. Settings (`web/.env.local` on the server)

`NEXT_PUBLIC_*` values are read at build time: change them, then rebuild.
Template: `web/.env.production.example`.

| Setting | Staging (test run) | Live site |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://stage.antisocialtalks.com` | `https://antisocialtalks.com` |
| `SITE_INDEXABLE` | `false` | `true` |
| `NEXT_PUBLIC_SHOP_OPEN` | `true` | `true` (only when everything in section 5 passes) |
| `PAYMENT_GATEWAY` | `stripe` | `stripe` |
| `STRIPE_SECRET_KEY` | `sk_test_…` | `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from the **test-mode** webhook | `whsec_…` from the **live-mode** webhook |
| `GELATO_API_KEY` | the new live-site key | the same key |
| `QIKINK_CLIENT_ID` / `QIKINK_CLIENT_SECRET` | Sandbox ID / secret | Live ID / secret |
| `QIKINK_BASE_URL` | `https://sandbox.qikink.com` | empty (uses the live API) |
| `CRON_SECRET` | `openssl rand -hex 32` | a different `openssl rand -hex 32` |
| `TEAM_NOTIFY_EMAIL` | `admin@antisocialtalks.com` | `admin@antisocialtalks.com` |
| `MAIL_FROM` | `"AntiSocialTalks <noreply@antisocialtalks.com>"` | same |
| `SMTP_HOST`, `SMTP_PORT` | keep the values already on the server | same |
| `SMTP_USER`, `SMTP_PASSWORD` | `noreply@antisocialtalks.com` and its password (section 4, step 4); leave `MS_*` and `RESEND_API_KEY` empty | same |
| `DIRECTUS_URL`, `DIRECTUS_TOKEN`, `NEXT_PUBLIC_DIRECTUS_URL` | as now | as now |

---

## 3. Deploy the branch (staging first, then live)

On the server, in the project folder:

```bash
git fetch origin
git checkout feature/shop-collections-hero
git pull
cd web
npm ci                      # dependencies
npm run cms:provision       # adds the shop fields (collection, product type, featured); never deletes
npm run build
# restart the site the usual way (pm2 / systemd)
```

Products, run in `web` **on the server** (Gelato downloads the print files
from the site's public address, so this can't be run from a laptop):

```bash
# Only if Drop 001 isn't in this CMS yet (staging already shows the collections):
SITE_URL=<site address> node ../cms/scripts/setup-drop-001.mjs "<path to the 00 CURRENT HANDOVER folder>" --dry   # check
SITE_URL=<site address> node ../cms/scripts/setup-drop-001.mjs "<path to the 00 CURRENT HANDOVER folder>"         # apply

# The ANTISOCIAL Wordmark Tee and Hoodie (1st and 2nd in The Originals; the tee is Featured):
node scripts/shop/add-products.mjs ../assets/merch/products.json --only=antisocial-wordmark-tee,antisocial-wordmark-hoodie

# The home page Shop card -> the tee ("ANTISOCIAL Wordmark Tee / The Originals. One word across the chest. / Shop the tee"):
node scripts/shop/home-shop-card.mjs ../assets/merch/home-shop-card.json

# If an earlier "The Original Antisocial Tee" (slug tee-antisocial) was added to this CMS,
# set it to Draft in the CMS (Shop Products); the Wordmark Tee replaces it.
```

---

## 4. Connect the services

1. **Stripe webhook** (Stripe dashboard → Developers → Webhooks → Add endpoint), once in test mode for staging and once in live mode for the live site:
   - URL: `https://<site>/api/webhooks/payment`
   - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
   - Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
2. **Gelato webhook** (Gelato dashboard → Developer → Webhooks): URL `https://<site>/api/webhooks/gelato`, order status events. This gives customers their tracking emails.
3. **Order job** (server crontab, every 5 minutes): shipping emails, refunds and cancels set in the CMS, unfinished checkouts.
   ```cron
   */5 * * * * curl -fsS -X POST -H "Authorization: Bearer <CRON_SECRET>" https://<site>/api/cron/orders > /dev/null
   ```
4. **Order emails (SMTP).** Customers get emails **from** `noreply@antisocialtalks.com`; the team copy goes **to** `admin@antisocialtalks.com`:
   ```bash
   SMTP_HOST=...                     # keep the host already on the server
   SMTP_PORT=...                     # keep the port already on the server
   SMTP_USER=noreply@antisocialtalks.com
   SMTP_PASSWORD=...                 # write any "$" as "\$" (the password has one)
   MAIL_FROM="AntiSocialTalks <noreply@antisocialtalks.com>"   # must be the same mailbox as SMTP_USER
   TEAM_NOTIFY_EMAIL=admin@antisocialtalks.com
   ```
   - Leave `MS_TENANT_ID`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET` and `RESEND_API_KEY` empty.
   - Microsoft 365 needs **Authenticated SMTP** switched on for this mailbox (Microsoft 365 admin centre → Users → the mailbox → Mail → Manage email apps). If the account uses multi-factor sign-in, use an app password.
   - Check with `npm run verify:mail` (signs in, sends nothing), then `node scripts/verify/verify-mail.mjs --to=<your email>` to send one test email.
5. **Rebuild and restart** after changing `.env.local`.
6. **Checks**, in `web` while the site runs (read-only; nothing is ordered or charged):
   ```bash
   npm run verify:shop      # settings, products, prices, print files, SKUs
   npm run verify:stripe    # keys, webhook, crontab
   npm run verify:gelato
   npm run verify:mail
   ```

---

## 5. Test run on staging (Stripe test keys)

Nothing is printed or charged: Gelato orders are drafts, and India goes to the Qikink sandbox.

1. Place one order per market (India, US, Canada, UK, UAE) with Stripe's test card `4242 4242 4242 4242`, any future date, any CVC.
2. For each order, check:
   - It shows as paid in the CMS `orders` collection.
   - **India:** it appears in the Qikink **sandbox**. **Others:** it appears as a **draft** in Gelato → Orders.
   - The confirmation email reaches the customer address used, and the copy reaches `admin@antisocialtalks.com`.
3. Test one refund or cancel from the CMS, and check that the order job handles it.
4. **Then request Qikink's live keys:** Qikink dashboard → Integrations → Open API → **Request Live API Credentials** → Yes. Qikink declines the request if the sandbox hasn't been used, so do it after step 1. Approval takes about 3 days.

---

## 6. Go live (antisocialtalks.com)

Only when all of these are true:

- [ ] Card added in Gelato (Billing → Payment → Methods). Also check Billing → Currency (currently EUR; USD matches the shop's prices, or use a multi-currency card).
- [ ] Qikink live keys received, and money added to the Qikink wallet (Add money, top bar).
- [ ] Stripe live account activated (business details, identity check, payout bank account). Stripe has confirmed that the Canadian account can accept **Indian cards in INR**. If not, India can be charged in USD; that is a small code change in `web/src/lib/markets.ts`.
- [x] Return / refund / shipping policy from the client is on the site (`/shipping-returns`), linked in the footer and at checkout. Stripe expects a visible refund policy.
- [ ] The client has approved the ANTISOCIAL Wordmark Tee and Hoodie for sale (print placement checked on Gelato's proof for the smallest and largest size, prices $39.99 / ₹569 and $59.99 / ₹1399).
- [ ] Section 5 passed on staging.

Then:

1. Set the **live** values from section 2 on the production server, then deploy (section 3) and connect the services (section 4) for `https://antisocialtalks.com`.
2. Place **one real order per market**, check it reaches Gelato or Qikink and that the emails arrive, then refund it (and cancel it in the Gelato or Qikink dashboard before it prints).
3. The shop is live.

---

## 7. Still needed from the client

1. Card details for Gelato (printing outside India) and Qikink (wallet top-up). They should be typed into the dashboards directly and never sent by email or stored in a file.
2. The live Stripe account and keys (test keys received 16 Dec).
3. Confirmation from Stripe about Indian cards in INR on the Canadian account.

Decided: no sales tax / GST is collected at checkout for now (12 Dec 2026).
