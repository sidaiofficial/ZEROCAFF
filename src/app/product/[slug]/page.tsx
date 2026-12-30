import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetail from '@/components/product-detail';
import { getServerCatalog, getServerProductBySlug } from '@/lib/server-data';
import { buildHreflangMap } from '@/lib/i18n';
import { siteConfig } from '@/lib/site';

export const revalidate = 60;

export async function generateStaticParams() {
  const catalog = await getServerCatalog();
  return catalog.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getServerProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: `${product.name} (${product.netWeight})`,
    description: product.description,
    alternates: {
      canonical: `/product/${product.slug}`,
      languages: buildHreflangMap(siteConfig.url, `/product/${product.slug}`),
    },
    openGraph: {
      title: `${product.name} — ${product.netWeight} | ZEROCAFF`,
      description: product.description,
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

export default async function ProductDetailCanonicalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, catalog] = await Promise.all([
    getServerProductBySlug(slug),
    getServerCatalog(),
  ]);

  if (!product) notFound();
  const related = catalog.filter((item) => item.slug !== product.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.name} (${product.netWeight})`,
    sku: product.sku,
    description: product.description,
    image: product.images.map((img) => (img.startsWith('http') ? img : `${siteConfig.url}${img}`)),
    brand: { '@type': 'Brand', name: siteConfig.name },
    offers: {
      '@type': 'Offer',
      url: `${siteConfig.url}/product/${product.slug}`,
      priceCurrency: 'INR',
      price: (product.priceInrPaise / 100).toFixed(2),
      availability: product.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} relatedProducts={related} />
    </>
  );
}
