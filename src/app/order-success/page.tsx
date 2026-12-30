import OrderConfirmationPage from '@/app/orders/confirmation/page';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'Order Confirmation',
  description: 'Your ZEROCAFF order confirmation and receipt details.',
  path: '/order-success',
  noindex: true,
});

export default OrderConfirmationPage;
