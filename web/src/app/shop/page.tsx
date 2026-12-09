import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { pageLinks } from '@/lib/meta';
import { PageHero } from '@/components/site/PageHero';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { EmptyState } from '@/components/ui/EmptyState';
import { getShopProducts } from '@/lib/content';
import { DELIVERS_TO } from '@/lib/markets';
import { gelatoIsConfigured, shopCurrency } from '@/lib/env';
import { shopIsOpen } from '@/lib/shop-status';
import { CATEGORIES, COLLECTIONS, collectionOf, featuredProducts, shopListHref, typeOf } from '@/lib/shop-catalog';
import { CoverTile, coverImage } from '@/components/shop/CoverTile';
import { ProductGrid } from '@/components/shop/ProductCard';

export const revalidate = 60;

export const metadata: Metadata = {
  ...pageLinks('/shop'),
  title: 'Shop',
  description: 'Wear the conversation. Statement streetwear for those who think differently: tees, hoodies, caps and tote bags, made to order.',
};

/**
 * The shop landing page (Merch Changes brief, Dec 2026): the banner, Shop by
 * Collection, Shop by Product, Featured Products, then a way into every product.
 */
export default async function ShopPage() {
  const products = await getShopProducts();
  const currency = shopCurrency();
  // A missing key is an operator problem, not a visitor's: say so in the server log.
  if (!gelatoIsConfigured()) {
    console.warn('[shop] GELATO_API_KEY is not set — live pricing and shipping quotes are off. Run npm run verify:gelato.');
  }

  const collections = COLLECTIONS.map((c) => ({ ...c, count: products.filter((p) => collectionOf(p) === c.slug).length })).filter((c) => c.count > 0);
  const categories = CATEGORIES.map((c) => ({ ...c, count: products.filter((p) => typeOf(p) === c.slug).length })).filter((c) => c.count > 0);
  const featured = featuredProducts(products);

  return (
    <>
      <PageHero eyebrow="The AntiSocial Shop" title="WEAR THE" accent="CONVERSATION" lede="Statement streetwear for those who think differently">
        <div className="flex flex-wrap items-center gap-4">
          <Button href="#collections" variant="solid-light" arrow>
            Shop the Collection
          </Button>
          {!shopIsOpen() && (
            <span className="rounded-full bg-signal/20 px-3 py-1.5 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-signal">
              Coming Soon
            </span>
          )}
        </div>
      </PageHero>

      {products.length === 0 ? (
        <section className="bg-cream py-16 lg:py-24">
          <Container>
            <EmptyState
              title="The first merch drop isn’t live yet."
              hint="Join the community and we’ll tell you when it is."
              action={
                <Button href="/community" variant="outline-dark" arrow>
                  Join the Community
                </Button>
              }
            />
          </Container>
        </section>
      ) : (
        <>
          <ShopSection id="collections" title="Shop by Collection">
            <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {collections.map((c, i) => (
                <li key={c.slug}>
                  <Reveal delay={i * 60}>
                    <CoverTile href={shopListHref({ collection: c.slug })} name={c.name} count={c.count} image={coverImage(products, c.cover)} priority={i < 2} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </ShopSection>

          <ShopSection id="products" title="Shop by Product" tone="white">
            <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {categories.map((c, i) => (
                <li key={c.slug}>
                  <Reveal delay={i * 60}>
                    <CoverTile href={shopListHref({ type: c.slug })} name={c.name} count={c.count} image={coverImage(products, c.cover)} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </ShopSection>

          {featured.length > 0 && (
            <ShopSection id="featured" title="Featured Products">
              <ProductGrid products={featured} currency={currency} />
            </ShopSection>
          )}

          <section aria-labelledby="all-title" className="bg-ink py-16 text-white lg:py-20">
            <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 id="all-title" className="headline text-[clamp(1.75rem,3.5vw,2.75rem)]">
                  View all <span className="text-signal">products</span>
                </h2>
                <p className="mt-3 text-sm text-white/60">
                  {products.length} pieces. Filter by collection or product. We ship to {DELIVERS_TO}.
                </p>
              </div>
              <Button href="/shop/all" variant="solid-light" arrow>
                View All Products
              </Button>
            </Container>
          </section>
        </>
      )}
    </>
  );
}

function ShopSection({ id, title, tone = 'cream', children }: { id: string; title: string; tone?: 'cream' | 'white'; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 py-16 lg:py-20 ${tone === 'white' ? 'bg-white' : 'bg-cream'}`}>
      <Container>
        <Reveal className="mb-8 lg:mb-10">
          <h2 id={`${id}-title`} className="headline text-[clamp(1.75rem,3.5vw,2.75rem)]">{title}</h2>
        </Reveal>
        {children}
      </Container>
    </section>
  );
}
