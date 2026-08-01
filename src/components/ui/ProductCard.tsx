"use client";
import React from "react";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import styles from "./ProductCard.module.css";
import { Product } from "@/services/productService";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  discount?: string;
  isNew?: boolean;
}

export default function ProductCard({ product, discount, isNew }: ProductCardProps) {
  const { addToCart } = useCart();
  const [adding, setAdding] = React.useState(false);
  
  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product.id, 1);
    setAdding(false);
  };
  return (
    <div className={styles.productCard}>
      {discount && <div className={styles.discountTag}>{discount}</div>}
      {isNew && <div className={styles.newBadgeSmall}>NUEVO</div>}
      
      <Link href={`/product/${product.id}`} className={styles.productImagePlaceholder}>
        {product.imageUrl ? (
           <img src={product.imageUrl} alt={product.name} className={styles.productImg}/>
        ) : (
          <span>Sin Imagen</span>
        )}
      </Link>
      
      <Link href={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <h3 className={styles.productTitleHover}>{product.name}</h3>
      </Link>
      
      <div className={styles.priceContainer}>
        {discount && (
          <span className={styles.originalPrice}>
            ${(product.price * 1.2).toFixed(2)}
          </span>
        )}
        <span className={styles.price}>${product.price}</span>
      </div>
      
      <div className={styles.ratingContainer}>
        <div className={styles.stars}>
          <Star size={14} fill="#fbbf24" color="#fbbf24" />
          <Star size={14} fill="#fbbf24" color="#fbbf24" />
          <Star size={14} fill="#fbbf24" color="#fbbf24" />
          <Star size={14} fill="#fbbf24" color="#fbbf24" />
          <Star size={14} fill="#e5e7eb" color="#e5e7eb" />
        </div>
        <span className={styles.reviewCount}>(124)</span>
      </div>
      
      <button 
        className={styles.addToCartIconBtn} 
        onClick={handleAddToCart}
        disabled={adding}
        title="Agregar al carrito"
      >
        <ShoppingCart size={20} />
      </button>
    </div>
  );
}
