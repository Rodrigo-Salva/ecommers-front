"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { Trash2, Plus, Minus } from 'lucide-react';
import styles from './page.module.css';

export default function CartPage() {
  const { items, removeFromCart, addToCart, totalPrice, totalItems } = useCart();
  const router = useRouter();

  if (items.length === 0) {
    return (
      <div className={styles.emptyCart}>
        <h2>Tu carrito está vacío</h2>
        <p>Parece que aún no has agregado nada.</p>
        <a href="/" className={styles.primaryBtn}>Ir a comprar</a>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '4rem 0' }}>
      <h1 style={{ marginBottom: '2rem' }}>Tu Carrito ({totalItems} items)</h1>
      
      <div className={styles.cartContainer}>
        <div className={styles.cartItems}>
          {items.map((item) => (
            <div key={item.id} className={styles.cartItem}>
              <div className={styles.itemImage}>
                {item.Product?.imageUrl ? (
                  <img src={item.Product.imageUrl} alt={item.Product?.name} />
                ) : (
                  <span>Sin Imagen</span>
                )}
              </div>
              
              <div className={styles.itemDetails}>
                <h3>{item.Product?.name}</h3>
                <p className={styles.itemPrice}>${item.Product?.price}</p>
              </div>
              
              <div className={styles.itemActions}>
                <div className={styles.quantityControls}>
                  <button onClick={() => addToCart(item.productId, item.quantity - 1)} disabled={item.quantity <= 1}>
                    <Minus size={16} />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => addToCart(item.productId, item.quantity + 1)}>
                    <Plus size={16} />
                  </button>
                </div>
                
                <p className={styles.itemTotal}>
                  ${((item.Product?.price || 0) * item.quantity).toFixed(2)}
                </p>
                
                <button 
                  className={styles.removeBtn} 
                  onClick={() => removeFromCart(item.id)}
                  title="Eliminar"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className={styles.cartSummary}>
          <h2>Resumen de Orden</h2>
          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Envío</span>
            <span>Gratis</span>
          </div>
          <div className={styles.summaryTotal}>
            <span>Total</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          
          <button 
            className={styles.checkoutBtn}
            onClick={() => router.push('/checkout')}
          >
            Proceder al Pago
          </button>
        </div>
      </div>
    </div>
  );
}
