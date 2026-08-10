import React from 'react';
import { getProductById } from '@/services/productService';
import { ShoppingCart, Star, Truck, ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import AddToCartButton from './AddToCartButton';
import ProductReviews from './ProductReviews';
import styles from './page.module.css';

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // En Next.js 15+, params es una Promesa y debe ser awaited
  const resolvedParams = await params;
  const product = await getProductById(Number(resolvedParams.id));

  if (!product) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Producto no encontrado</h2>
        <Link href="/shop" style={{ color: 'var(--primary-color)', marginTop: '1rem', display: 'inline-block' }}>
          Volver a la tienda
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <Link href="/shop" className={styles.backLink}>
        <ArrowLeft size={16} /> Volver a la tienda
      </Link>

      <div className={styles.productContainer}>
        <div className={styles.imageGallery}>
          <div className={styles.mainImage}>
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <span>Sin Imagen</span>
            )}
          </div>
        </div>

        <div className={styles.productInfo}>
          <div className={styles.categoryName}>
            {product.Category?.name || 'Categoría General'}
          </div>
          <h1>{product.name}</h1>
          
          <div className={styles.rating}>
            <div className={styles.stars}>
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              <Star size={16} fill="#e5e7eb" color="#e5e7eb" />
            </div>
            <span>4.0 (124 reseñas)</span>
          </div>

          <div className={styles.priceSection}>
            <span className={styles.price}>${product.price}</span>
            <span className={styles.originalPrice}>${(product.price * 1.2).toFixed(2)}</span>
            <span className={styles.discountBadge}>Ahorras 20%</span>
          </div>

          <div style={{ margin: '1rem 0', padding: '0.75rem', backgroundColor: product.stock > 0 ? '#ecfdf5' : '#fef2f2', borderRadius: '0.5rem', display: 'inline-block' }}>
            <strong style={{ color: product.stock > 0 ? '#059669' : '#dc2626' }}>
              {product.stock > 0 ? `✓ Stock disponible: ${product.stock} unidades` : '✗ Producto agotado'}
            </strong>
          </div>

          <p className={styles.description}>
            {product.description || 'Este es un producto increíble con características de primera calidad, diseñado específicamente para brindar la mejor experiencia posible a nuestros clientes. Construido con materiales duraderos.'}
          </p>

          {/* Client component para manejar el estado del botón */}
          <AddToCartButton productId={product.id} stock={product.stock} />

          <div className={styles.benefitsList}>
            <div className={styles.benefit}>
              <Truck size={20} color="var(--primary-color)" />
              <div>
                <strong>Envío Gratis</strong>
                <p>En pedidos mayores a $100</p>
              </div>
            </div>
            <div className={styles.benefit}>
              <ShieldCheck size={20} color="var(--primary-color)" />
              <div>
                <strong>Garantía de 1 Año</strong>
                <p>Directamente con el fabricante</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reseñas Section */}
      <ProductReviews productId={product.id} />
    </div>
  );
}
