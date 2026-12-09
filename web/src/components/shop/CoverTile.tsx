import Link from 'next/link';
import { Media } from '@/components/ui/Media';
import { assetUrl } from '@/lib/directus';
import { imagesFor, slugify, type ShopProduct } from '@/lib/content';
import type { CoverRef } from '@/lib/shop-catalog';

/** The photo a cover names: that product's main photo in that colour. */
export function coverImage(products: ShopProduct[], cover: CoverRef): string | null {
  const product = products.find((p) => (p.slug || slugify(p.title)) === cover.product);
  if (!product) return null;
  const pics = imagesFor(product, cover.colour || null);
  return pics.photo || pics.mockup;
}

/**
 * A collection or product-type tile: one photo at a fixed 4:5, cropped from
 * the upper part so the statement artwork stays in frame, with the name over
 * a dark fade and how many pieces it holds.
 */
export function CoverTile({ href, name, count, image, priority = false }: { href: string; name: string; count: number; image: string | null; priority?: boolean }) {
  return (
    <Link href={href} className="group relative block overflow-hidden rounded-[1.25rem] bg-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-signal">
      <Media
        src={assetUrl(image, { width: 900, height: 1125 })}
        alt=""
        priority={priority}
        position="50% 30%"
        sizes="(max-width: 640px) 50vw, 25vw"
        className="aspect-[4/5] w-full"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-5">
        <div>
          <p className="text-[clamp(1rem,1.6vw,1.375rem)] font-black uppercase leading-[1.05] tracking-[-0.01em]">{name}</p>
          <p className="mt-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-white/65">
            {count} {count === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
        <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 transition group-hover:bg-signal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-3.5 w-3.5">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
