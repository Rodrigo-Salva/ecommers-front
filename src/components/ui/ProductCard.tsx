"use client";
import React from "react";
import Link from "next/link";
import { ShoppingCart, Star, Heart } from "lucide-react";
import styles from "./ProductCard.module.css";
import { Product } from "@/services/productService";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

interface ProductCardProps {
  product: Product;
  discount?: string;
  isNew?: boolean;
}

export default function ProductCard({ product, discount, isNew }: ProductCardProps) {
  const { addToCart } = useCart();
  const { wishlistProductIds, toggleWishlist } = useWishlist();
  const [adding, setAdding] = React.useState(false);
  
  const isWishlisted = wishlistProductIds.has(product.id);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    setAdding(true);
    await addToCart(product.id, 1);
    setAdding(false);
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    await toggleWishlist(product.id);
  };

  return (
    <div className={styles.productCard}>
      {discount && <div className={styles.discountTag}>{discount}</div>}
      {isNew && <div className={styles.newBadgeSmall}>NUEVO</div>}
      
      <button 
        className={styles.wishlistBtn} 
        onClick={handleToggleWishlist}
        title={isWishlisted ? "Quitar de favoritos" : "Agregar a favoritos"}
      >
        <Heart size={20} fill={isWishlisted ? "#ef4444" : "transparent"} color={isWishlisted ? "#ef4444" : "#64748b"} />
      </button>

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
      
      <div style={{ fontSize: '0.8rem', color: product.stock > 0 ? '#10b981' : '#ef4444', marginBottom: '0.5rem', fontWeight: 500 }}>
        {product.stock > 0 ? `Stock: ${product.stock} disponibles` : 'Agotado'}
      </div>
      
      {/* 
        Las reseñas reales se implementarán más adelante conectando con la base de datos.
      */}
      
      <button 
        className={styles.addToCartIconBtn} 
        onClick={handleAddToCart}
        disabled={adding || product.stock === 0}
        title={product.stock === 0 ? "Agotado" : "Agregar al carrito"}
        style={{ opacity: product.stock === 0 ? 0.5 : 1, cursor: product.stock === 0 ? 'not-allowed' : 'pointer' }}
      >
        <ShoppingCart size={20} />
      </button>
    </div>
  );
}
