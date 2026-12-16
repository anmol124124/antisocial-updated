import type { Metadata } from 'next';
import { pageLinks } from '@/lib/meta';
import { LegalPage } from '@/components/legal/LegalPage';
import { SHIPPING_RETURNS } from '@/lib/legal';

export const metadata: Metadata = {
  ...pageLinks('/shipping-returns'),
  title: 'Shipping, Returns & Refunds',
  description:
    'Where AntiSocial delivers, returns and exchanges, damaged or incorrect items, cancellations and refunds.',
};

export default function ShippingReturnsPage() {
  return <LegalPage doc={SHIPPING_RETURNS} eyebrow="Shop" />;
}
