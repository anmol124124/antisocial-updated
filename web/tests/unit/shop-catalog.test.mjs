import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('shop catalogue (collections, product types, featured)', async () => {
  const { COLLECTIONS, CATEGORIES, collectionOf, typeOf, inShopOrder, filterProducts, featuredProducts, shopListHref, isCollection, isProductType } =
    await import('@/lib/shop-catalog');

  const p = (id, title, extra = {}) => ({ id, title, sort: id, ...extra });
  const products = [
    p(1, 'Question Everything Hoodie'),
    p(2, 'Thinking Cap'),
    p(3, 'Skip the Small Talk Tote Bag'),
    p(4, 'Better Questions Tee'),
    p(100, 'Members Club Tee', { collection: 'members-club', product_type: 'tee' }),
    p(101, 'Members Club Hoodie', { collection: 'members-club', product_type: 'hoodie' }),
    p(102, 'Unorthodox Tee', { collection: 'unscripted-edit', product_type: 'tee' }),
    p(103, 'Unorthodox Hoodie', { collection: 'unscripted-edit', product_type: 'hoodie' }),
    p(104, 'Unfiltered Tee', { collection: 'unscripted-edit', product_type: 'tee' }),
    p(106, 'Antisocial Tee', { collection: 'social-commentary', product_type: 'tee' }),
    p(107, 'Antisocial Hoodie', { collection: 'social-commentary', product_type: 'hoodie' }),
    p(108, 'The F*cking Irony Tee', { collection: 'social-commentary', product_type: 'tee' }),
    p(109, 'The F*cking Irony Hoodie', { collection: 'social-commentary', product_type: 'hoodie' }),
    p(110, 'Everybody’s Offended Tee', { collection: 'social-commentary', product_type: 'tee' }),
  ];

  test('the brief’s four collections, new ones first, and four product types', () => {
    assert.deepEqual(COLLECTIONS.map((c) => c.name), ['Members Club', 'The Unscripted Edit', 'Social Commentary', 'The Originals']);
    assert.deepEqual(CATEGORIES.map((c) => c.name), ['T-Shirts', 'Hoodies', 'Caps', 'Tote Bags']);
  });

  test('no collection = The Originals; no type = from the title', () => {
    assert.equal(collectionOf(p(1, 'Think Bigger Tee')), 'originals');
    assert.equal(collectionOf(p(1, 'X', { collection: 'nonsense' })), 'originals');
    assert.equal(typeOf(p(1, 'Think Bigger Tee')), 'tee');
    assert.equal(typeOf(p(1, 'Disrupt Cap')), 'cap');
    assert.equal(typeOf(p(1, 'Not Anti-Society Tote Bag')), 'tote');
    assert.equal(typeOf(p(1, 'Not Anti-People. Anti-Silence. Hoodie')), 'hoodie');
    assert.equal(typeOf(p(1, 'Gift card')), null);
    assert.equal(typeOf(p(1, 'Odd name', { product_type: 'cap' })), 'cap');
  });

  test('the new collections come before The Originals, whatever the CMS sort', () => {
    const order = inShopOrder(products).map((x) => x.id);
    assert.deepEqual(order.slice(0, 2), [100, 101]);
    assert.deepEqual(order.slice(-4), [1, 2, 3, 4]);
  });

  test('filters by collection, by type, and by both', () => {
    assert.deepEqual(filterProducts(products, { collection: 'members-club' }).map((x) => x.id), [100, 101]);
    assert.deepEqual(filterProducts(products, { type: 'tee' }).map((x) => x.id), [100, 102, 104, 106, 108, 110, 4]);
    assert.deepEqual(filterProducts(products, { collection: 'social-commentary', type: 'hoodie' }).map((x) => x.id), [107, 109]);
    assert.deepEqual(filterProducts(products, { collection: 'originals', type: 'cap' }).map((x) => x.id), [2]);
    assert.equal(filterProducts(products, {}).length, products.length);
  });

  test('featured: the ticked ones; until then two full rows from the new collections', () => {
    const fallback = featuredProducts(products).map((x) => x.id);
    assert.deepEqual(fallback, [100, 101, 102, 103, 106, 107, 108, 109]);
    const ticked = products.map((x) => (x.id === 3 || x.id === 104 ? { ...x, featured: true } : x));
    assert.deepEqual(featuredProducts(ticked).map((x) => x.id), [104, 3]);
  });

  test('filter links keep only what is set, and only known values are accepted', () => {
    assert.equal(shopListHref({}), '/shop/all');
    assert.equal(shopListHref({ collection: 'members-club' }), '/shop/all?collection=members-club');
    assert.equal(shopListHref({ collection: 'originals', type: 'tote' }), '/shop/all?collection=originals&type=tote');
    assert.equal(isCollection('social-commentary'), true);
    assert.equal(isCollection('<script>'), false);
    assert.equal(isProductType('hoodie'), true);
    assert.equal(isProductType('shoe'), false);
  });
});

describe('home hero statements', async () => {
  const { statementsFrom, withoutFullStop, DEFAULT_STATEMENTS } = await import('@/lib/hero');

  test('headline lines lose their full stops', () => {
    assert.equal(withoutFullStop('They called us AntiSocial.'), 'They called us AntiSocial');
    assert.equal(withoutFullStop('We decided to talk'), 'We decided to talk');
  });

  test('CMS lines "first · second" become the statements', () => {
    assert.deepEqual(statementsFrom(['Not anti-society · Anti-silence', 'Not anti-debate · Anti-division.']), [
      { lead: 'Not anti-society', reply: 'Anti-silence' },
      { lead: 'Not anti-debate', reply: 'Anti-division' },
    ]);
  });

  test('the old two-line reply (no separator) falls back to the brief’s four statements', () => {
    assert.deepEqual(statementsFrom(['Not anti-society.', 'Anti-silence.']), DEFAULT_STATEMENTS);
    assert.equal(DEFAULT_STATEMENTS.length, 4);
  });
});
