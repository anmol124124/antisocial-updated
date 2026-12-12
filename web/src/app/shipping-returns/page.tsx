import type { Metadata } from 'next';
import { pageLinks } from '@/lib/meta';
import { LegalPage } from '@/components/legal/LegalPage';
import { SHIPPING_RETURNS } from '@/lib/legal';

export const metadata: Metadata = {
  ...pageLinks('/shipping-returns'),
  title: 'Shipping and Returns',
  description:
    'Where AntiSocial Talks delivers, delivery times and costs, and what to do if an item arrives damaged, faulty or misprinted.',
};

export default function ShippingReturnsPage() {
  return <LegalPage doc={SHIPPING_RETURNS} eyebrow="Shop" />;
}
