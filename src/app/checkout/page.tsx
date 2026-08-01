"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { checkout } from '@/services/orderService';
import styles from './page.module.css';
import { CheckCircle2 } from 'lucide-react';

export default function CheckoutPage() {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const { items, totalPrice, clearCart } = useCart();
  const { token } = useAuth();
  const router = useRouter();

  if (items.length === 0 && !success) {
    router.push('/cart');
    return null;
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Debes iniciar sesión para completar la compra.');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      await checkout(token, address);
      setSuccess(true);
      clearCart();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error procesando tu orden.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.successContainer}>
        <CheckCircle2 size={64} color="#10b981" />
        <h2>¡Orden Completada!</h2>
        <p>Tu compra ha sido procesada con éxito. Te hemos enviado un correo de confirmación.</p>
        <button onClick={() => router.push('/shop')} className={styles.primaryBtn}>
          Seguir Comprando
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '4rem 0' }}>
      <h1 style={{ marginBottom: '2rem' }}>Finalizar Compra</h1>
      
      <div className={styles.checkoutGrid}>
        <div className={styles.checkoutForm}>
          <h2>Dirección de Envío</h2>
          {error && <div className={styles.errorMessage}>{error}</div>}
          
          <form onSubmit={handleCheckout}>
            <div className={styles.inputGroup}>
              <label>Dirección Completa</label>
              <textarea 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                placeholder="Calle, Número, Ciudad, Código Postal"
                rows={4}
              />
            </div>
            
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Procesando...' : 'Confirmar Orden'}
            </button>
          </form>
        </div>
        
        <div className={styles.orderSummary}>
          <h2>Resumen ({items.length} items)</h2>
          <div className={styles.summaryItems}>
            {items.map(item => (
              <div key={item.id} className={styles.summaryItem}>
                <span className={styles.itemName}>
                  {item.quantity}x {item.Product?.name}
                </span>
                <span>${((item.Product?.price || 0) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className={styles.summaryTotal}>
            <span>Total a Pagar</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
