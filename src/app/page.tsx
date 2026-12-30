import Storefront from '@/components/storefront';
import { getServerCatalog } from '@/lib/server-data';
import { siteConfig } from '@/lib/site';

export const revalidate = 60;

export default async function HomePage() {
  const catalog = await getServerCatalog();

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: catalog.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        image: `${siteConfig.url}${product.image}`,
        url: `${siteConfig.url}/products/${product.slug}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: (product.priceInrPaise / 100).toFixed(2),
          availability: product.available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <Storefront />
    </>
  );
}
