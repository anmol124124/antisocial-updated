import type { Metadata } from 'next';
import Link from 'next/link';
import { pageLinks } from '@/lib/meta';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { getShopProducts } from '@/lib/content';
import { shopCurrency } from '@/lib/env';
import { CATEGORIES, COLLECTIONS, filterProducts, isCollection, isProductType, shopListHref } from '@/lib/shop-catalog';
import { ProductGrid } from '@/components/shop/ProductCard';

export const revalidate = 60;

type Search = Promise<{ collection?: string | string[]; type?: string | string[] }>;

/** The filters from the address, ignoring anything that isn't a known collection or type. */
async function filtersOf(searchParams: Search) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const collection = one(q.collection);
  const type = one(q.type);
  return {
    collection: isCollection(collection) ? collection : null,
    type: isProductType(type) ? type : null,
  };
}

function headingOf({ collection, type }: Awaited<ReturnType<typeof filtersOf>>) {
  const c = COLLECTIONS.find((x) => x.slug === collection)?.name;
  const t = CATEGORIES.find((x) => x.slug === type)?.name;
  if (c && t) return `${c}: ${t}`;
  return c || t || 'All Products';
}

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const filters = await filtersOf(searchParams);
  return {
    // One canonical address for every filter, so search engines see one page.
    ...pageLinks('/shop/all'),
    title: `${headingOf(filters)} | Shop`,
    description: 'Every AntiSocial piece: tees, hoodies, caps and tote bags across Members Club, The Unscripted Edit, Social Commentary and The Originals.',
  };
}

/**
 * Every product, filterable by collection and by product type (Merch Changes
 * brief, s.3), both at once. Filters are plain links, so each view has its own
 * address and works without JavaScript.
 */
export default async function AllProductsPage({ searchParams }: { searchParams: Search }) {
  const filters = await filtersOf(searchParams);
  const all = await getShopProducts();
  const products = filterProducts(all, filters);
  const filtered = Boolean(filters.collection || filters.type);

  return (
    <section className="bg-cream py-12 lg:py-16">
      <Container>
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-mute transition-colors hover:text-ink"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden className="h-3 w-3">
            <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Shop
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="headline text-[clamp(2rem,4.5vw,3.25rem)]">{headingOf(filters)}</h1>
          <p className="text-sm text-ink-mute" aria-live="polite">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <nav aria-label="Filter products" className="mb-10 space-y-3 border-y border-ink/10 py-5">
          <FilterRow
            label="Collection"
            options={COLLECTIONS.map((c) => ({ value: c.slug, name: c.name }))}
            current={filters.collection}
            hrefFor={(value) => shopListHref({ collection: value, type: filters.type })}
          />
          <FilterRow
            label="Product"
            options={CATEGORIES.map((c) => ({ value: c.slug, name: c.name }))}
            current={filters.type}
            hrefFor={(value) => shopListHref({ collection: filters.collection, type: value })}
          />
        </nav>

        {products.length ? (
          <ProductGrid products={products} currency={shopCurrency()} />
        ) : (
          <EmptyState
            title="Nothing here yet."
            hint={filtered ? 'No pieces match both filters. Try another combination.' : 'The shop is being restocked.'}
            action={
              <Button href="/shop/all" variant="outline-dark" arrow>
                See all products
              </Button>
            }
          />
        )}
      </Container>
    </section>
  );
}

function FilterRow({
  label,
  options,
  current,
  hrefFor,
}: {
  label: string;
  options: { value: string; name: string }[];
  current: string | null;
  hrefFor: (value: string | null) => string;
}) {
  const chip = (active: boolean) =>
    `inline-flex items-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
      active ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-ink/15 hover:ring-ink/40'
    }`;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ink-mute">{label}</span>
      <ul className="no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5 sm:mr-0 sm:flex-wrap sm:pr-0">
        <li>
          <Link href={hrefFor(null)} scroll={false} aria-current={current === null ? 'page' : undefined} className={chip(current === null)}>
            All
          </Link>
        </li>
        {options.map((o) => (
          <li key={o.value}>
            <Link href={hrefFor(o.value)} scroll={false} aria-current={current === o.value ? 'page' : undefined} className={chip(current === o.value)}>
              {o.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
