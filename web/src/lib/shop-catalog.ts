import type { ShopProduct } from './content';

/**
 * How the shop is organised (Merch Changes brief, Dec 2026): four collections
 * and four product types. A product's collection and type are set in the CMS
 * (shop_products.collection / product_type); a product without a collection
 * belongs to The Originals, and one without a type gets it from its title.
 *
 * Covers use existing product photos, named by product and colour, so they
 * follow the CMS: replacing that colour's photo replaces the cover.
 */

export type CollectionSlug = 'members-club' | 'unscripted-edit' | 'social-commentary' | 'originals';
export type ProductType = 'tee' | 'hoodie' | 'cap' | 'tote';

/** A cover: that product's photo in that colour. */
export type CoverRef = { product: string; colour: string };

export type ShopCollection = { slug: CollectionSlug; name: string; cover: CoverRef };
export type ShopCategory = { slug: ProductType; name: string; cover: CoverRef };

/** In the order the shop shows them: the three new collections first, The Originals after. */
export const COLLECTIONS: ShopCollection[] = [
  { slug: 'members-club', name: 'Members Club', cover: { product: 'members-club-hoodie', colour: 'Ecru' } },
  { slug: 'unscripted-edit', name: 'The Unscripted Edit', cover: { product: 'unorthodox-tee', colour: 'Black' } },
  { slug: 'social-commentary', name: 'Social Commentary', cover: { product: 'a-society-of-hypocrites-tee', colour: 'White' } },
  { slug: 'originals', name: 'The Originals', cover: { product: 'hoodie-question-everything', colour: 'Black' } },
];

export const CATEGORIES: ShopCategory[] = [
  { slug: 'tee', name: 'T-Shirts', cover: { product: 'members-club-tee', colour: 'White' } },
  { slug: 'hoodie', name: 'Hoodies', cover: { product: 'unfiltered-hoodie', colour: 'Black' } },
  { slug: 'cap', name: 'Caps', cover: { product: 'cap-thinking', colour: '' } },
  { slug: 'tote', name: 'Tote Bags', cover: { product: 'tote-skip-the-small-talk', colour: '' } },
];

const COLLECTION_SLUGS = COLLECTIONS.map((c) => c.slug) as string[];
const TYPE_SLUGS = CATEGORIES.map((c) => c.slug) as string[];

export const isCollection = (value: unknown): value is CollectionSlug => typeof value === 'string' && COLLECTION_SLUGS.includes(value);
export const isProductType = (value: unknown): value is ProductType => typeof value === 'string' && TYPE_SLUGS.includes(value);

type Catalogued = Pick<ShopProduct, 'title'> & {
  collection?: string | null;
  product_type?: string | null;
  featured?: boolean | null;
  sort?: number | null;
  id?: number;
};

export function collectionOf(product: Catalogued): CollectionSlug {
  return isCollection(product.collection) ? product.collection : 'originals';
}

export function typeOf(product: Catalogued): ProductType | null {
  if (isProductType(product.product_type)) return product.product_type;
  const title = product.title.toLowerCase();
  if (/\btote\b/.test(title)) return 'tote';
  if (/\bcap\b/.test(title)) return 'cap';
  if (/\bhoodie\b/.test(title)) return 'hoodie';
  if (/\b(tee|t-shirt)\b/.test(title)) return 'tee';
  return null;
}

/** Collection order first (new collections before The Originals), then the CMS sort. */
export function inShopOrder<T extends Catalogued>(products: T[]): T[] {
  const rank = (p: T) => COLLECTION_SLUGS.indexOf(collectionOf(p));
  return [...products].sort(
    (a, b) => rank(a) - rank(b) || (a.sort ?? Infinity) - (b.sort ?? Infinity) || (a.id ?? 0) - (b.id ?? 0),
  );
}

export function filterProducts<T extends Catalogued>(
  products: T[],
  { collection, type }: { collection?: CollectionSlug | null; type?: ProductType | null },
): T[] {
  return inShopOrder(products).filter(
    (p) => (!collection || collectionOf(p) === collection) && (!type || typeOf(p) === type),
  );
}

/** Until products are ticked "featured": how many each new collection gives (two full rows of four). */
const DEFAULT_FEATURED: Partial<Record<CollectionSlug, number>> = { 'members-club': 2, 'unscripted-edit': 2, 'social-commentary': 4 };

/**
 * Featured Products: the ones ticked "featured" in the CMS. Until any are,
 * the first pieces of each new collection, so the section is never empty.
 */
export function featuredProducts<T extends Catalogued>(products: T[], max = 8): T[] {
  const ordered = inShopOrder(products);
  const picked = ordered.filter((p) => p.featured);
  if (picked.length) return picked.slice(0, max);
  return COLLECTIONS.flatMap((c) => ordered.filter((p) => collectionOf(p) === c.slug).slice(0, DEFAULT_FEATURED[c.slug] ?? 0)).slice(0, max);
}

/** The /shop/all link for a filter, keeping only the parts that are set. */
export function shopListHref({ collection, type }: { collection?: string | null; type?: string | null }): string {
  const params = new URLSearchParams();
  if (collection) params.set('collection', collection);
  if (type) params.set('type', type);
  const query = params.toString();
  return query ? `/shop/all?${query}` : '/shop/all';
}
