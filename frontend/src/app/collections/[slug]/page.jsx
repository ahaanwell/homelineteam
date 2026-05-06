import { generateCategoryMetadata, generateCategoryStructuredData } from '@/utils/metadata';
import api from '@/services/api';
import CategoryPageClient from './CategoryPageClient';

// ✅ This is what Next.js uses for SEO meta tags
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const category = await api.getCategoryBySlug(slug);
    return generateCategoryMetadata(category);
  } catch {
    return { title: 'Category', description: 'Explore our collection' };
  }
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;

  let category = null;
  let products = [];
  let filterOptions = null;

  try {
    [category, filterOptions] = await Promise.all([
      api.getCategoryBySlug(slug),
      api.getCategoryFilterOptions(slug),
    ]);

    const productsData = await api.getCategoryProducts(slug, { sort: 'newest' });

    if (Array.isArray(productsData)) products = productsData;
    else if (productsData?.products) products = productsData.products;
    else if (productsData?.data) products = productsData.data;
  } catch {
    category = { name: 'Category', description: 'Explore our amazing collection' };
    filterOptions = {
      priceRange: { min: 0, max: 10000 },
      brands: [],
      ratings: [5, 4, 3, 2, 1],
      availability: ['In Stock', 'Out of Stock', 'Pre-order'],
      importantFilters: [],
    };
  }

  // ✅ Structured data injected server-side for SEO crawlers
  const structuredData = generateCategoryStructuredData(category);
  const canonicalUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/collections/${slug}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <link rel="canonical" href={canonicalUrl} />

      {/* ✅ H1 + description rendered server-side — crawlers see this immediately */}
      <CategoryPageClient
        slug={slug}
        initialCategory={category}
        initialProducts={products}
        initialFilterOptions={filterOptions}
      />
    </>
  );
}