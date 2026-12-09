import Link from 'next/link';
import { Media } from '@/components/ui/Media';
import { assetUrl } from '@/lib/directus';
import { imagesFor, slugify, type ShopProduct } from '@/lib/content';
import { marketsFor } from '@/lib/cart-pricing';
import { MarketPrice } from './MarketPrice';

/** The colours a product can be bought in, with the swatch set in the CMS. */
export function swatchesOf(product: ShopProduct): { name: string; swatch: string }[] {
  // Only colours that can be made somewhere (a colour waiting for its Qikink code is left out).
  const sellable = (product.variants || []).filter((v) => marketsFor(product, v).length > 0);
  const names = [...new Set(sellable.map((v) => v.color).filter(Boolean))] as string[];
  return names.flatMap((name) => {
    const swatch = product.colorways?.[name]?.swatch;
    return swatch ? [{ name, swatch }] : [];
  });
}

/** The card's two pictures: the main photo, and the next one, shown on hover. */
function cardImages(product: ShopProduct): { main: string | null; hover: string | null } {
  const first = (product.variants || []).find((v) => v.color)?.color ?? null;
  const pics = imagesFor(product, first);
  const main = pics.photo || pics.mockup;
  const hover = [...pics.gallery, pics.mockup, pics.back].find((id) => id && id !== main) || null;
  return { main, hover };
}

/**
 * One product in a grid (Merch Changes brief, s.5): picture, name, price and
 * the colours, nothing else; the description lives on the product page.
 * Hovering shows the second photo (for the new collections, the front).
 */
export function ProductCard({ product, currency, priority = false }: { product: ShopProduct; currency: string; priority?: boolean }) {
  const slug = product.slug || slugify(product.title);
  const { main, hover } = cardImages(product);
  const swatches = swatchesOf(product);
  const size = { width: 800, height: 1000 };
  return (
    <Link href={`/shop/${slug}`} className="group block focus:outline-none">
      <div className="relative overflow-hidden rounded-[1.25rem] ring-1 ring-ink/[0.06] transition duration-500 group-hover:shadow-xl group-hover:shadow-black/10 group-focus-visible:ring-2 group-focus-visible:ring-signal">
        <Media
          src={assetUrl(main, size)}
          alt={product.title}
          priority={priority}
          position="50% 30%"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="aspect-[4/5] w-full"
        />
        {hover && (
          <div aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <Media
              src={assetUrl(hover, size)}
              alt=""
              position="50% 30%"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="h-full w-full"
            />
          </div>
        )}
      </div>
      <div className="px-1 pt-4">
        <h3 className="text-[0.9375rem] font-bold leading-snug tracking-tight">{product.title}</h3>
        {/* Price and colours share a line; on the narrowest phones the colours drop under the price. */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <p className="text-sm font-semibold text-ink/80">
            <MarketPrice prices={product.prices} price={product.price} currency={product.currency || currency} />
          </p>
          {swatches.length > 0 && (
            <p className="flex items-center gap-1.5" aria-label={`Colours: ${swatches.map((s) => s.name).join(', ')}`}>
              {swatches.map((s) => (
                <span key={s.name} title={s.name} className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/25" style={{ background: s.swatch }} />
              ))}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

/** A grid of product cards: two across on phones, up to four on wide screens. */
export function ProductGrid({ products, currency }: { products: ShopProduct[]; currency: string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard product={product} currency={currency} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
