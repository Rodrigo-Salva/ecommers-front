import React from 'react';
import { getProducts } from '@/services/productService';
import ProductCard from '@/components/ui/ProductCard';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <div className="container" style={{ padding: '3rem 0' }}>
      <div className={styles.shopHeader}>
        <h1>Todos los Productos</h1>
        <p>Explora nuestro catálogo completo con más de {products.length} artículos increíbles.</p>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Categoría:</label>
          <select className={styles.selectBox}>
            <option value="all">Todas</option>
            <option value="electronics">Electrónica</option>
            <option value="clothing">Ropa</option>
          </select>
        </div>
        <div className={styles.filterGroup}>
          <label>Ordenar por:</label>
          <select className={styles.selectBox}>
            <option value="newest">Más nuevos</option>
            <option value="price_asc">Precio: Menor a Mayor</option>
            <option value="price_desc">Precio: Mayor a Menor</option>
          </select>
        </div>
      </div>

      <div className={styles.productGrid}>
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
