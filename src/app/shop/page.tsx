import React from 'react';
import { getProducts } from '@/services/productService';
import ProductCard from '@/components/ui/ProductCard';
import ShopFilters from './ShopFilters';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | undefined }> }) {
  const resolvedParams = await searchParams;
  const products = await getProducts(resolvedParams);

  return (
    <div className="container" style={{ padding: '3rem 0' }}>
      <div className={styles.shopHeader}>
        <h1>Todos los Productos</h1>
        <p>Explora nuestro catálogo completo con más de {products.length} artículos increíbles.</p>
      </div>

      <ShopFilters />

      <div className={styles.productGrid}>
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
