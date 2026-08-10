"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { checkout } from '@/services/orderService';
import styles from './page.module.css';
import { useNotification } from '@/context/NotificationContext';
import { validateCoupon } from '@/services/couponService';
import { getMyAddresses, Address } from '@/services/addressService';
import { CheckCircle2, Ticket, MapPin } from 'lucide-react';

export default function CheckoutPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [validCoupon, setValidCoupon] = useState<any>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);

  const { items, totalPrice, clearCart } = useCart();
  const { token } = useAuth();
  const { showNotification } = useNotification();
  const router = useRouter();

  if (items.length === 0 && !success) {
    router.push('/cart');
    return null;
  }
  
  useEffect(() => {
    if (token) {
      getMyAddresses(token).then(data => {
        setAddresses(data);
        if (data.length > 0) {
          setSelectedAddressId(data[0].id);
        }
      }).catch(console.error);
    }
  }, [token]);
  
  const handleValidateCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      // Send the current items so backend could potentially validate if it applies
      // For now, our backend validate endpoint just checks validity
      const data = await validateCoupon(couponInput, items);
      setValidCoupon(data.coupon);
      showNotification('Cupón aplicado', 'success');
      
      // Calculate discount locally just for UI display
      let discount = 0;
      const coupon = data.coupon;
      
      if (coupon.discountType === 'percentage') {
        let applicableTotal = 0;
        items.forEach(item => {
          let itemPrice = Number(item.Product?.price || 0) * item.quantity;
          let applies = false;
          if (!coupon.productId && !coupon.categoryId) applies = true;
          else if (coupon.productId === item.productId) applies = true;
          else if (coupon.categoryId === item.Product?.categoryId) applies = true;
          
          if (applies) applicableTotal += itemPrice;
        });
        discount = applicableTotal * (coupon.discountValue / 100);
      } else {
        // Fixed global discount
        discount = Number(coupon.discountValue);
      }
      
      if (discount > totalPrice) discount = totalPrice;
      setDiscountAmount(discount);
      
    } catch (err: any) {
      setValidCoupon(null);
      setDiscountAmount(0);
      showNotification(err.response?.data?.message || 'Cupón inválido', 'error');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showNotification('Debes iniciar sesión para completar la compra.', 'error');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      if (!selectedAddressId) {
        showNotification('Selecciona una dirección de envío.', 'error');
        setLoading(false);
        return;
      }
      await checkout(token, selectedAddressId, 'tarjeta', validCoupon ? validCoupon.code : undefined);
      setSuccess(true);
      clearCart();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Error procesando tu orden.', 'error');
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
        <button onClick={() => router.push('/')} className={styles.primaryBtn}>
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
          <h2>Información de Envío</h2>
          {error && <div className={styles.errorMessage}>{error}</div>}
          
          <form onSubmit={handleCheckout}>
            <div className={styles.inputGroup}>
              <label>Selecciona una dirección</label>
              {addresses.length === 0 ? (
                <p>No tienes direcciones guardadas. Ve a tu perfil para agregar una.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {addresses.map(addr => (
                    <div 
                      key={addr.id} 
                      onClick={() => setSelectedAddressId(addr.id)}
                      style={{ 
                        border: selectedAddressId === addr.id ? '2px solid var(--primary-color)' : '1px solid #ccc',
                        padding: '1rem',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        backgroundColor: selectedAddressId === addr.id ? 'rgba(59, 130, 246, 0.05)' : 'white'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <MapPin size={18} color="var(--primary-color)" />
                        <strong>{addr.label}</strong>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                        {addr.street}, {addr.city} {addr.zipCode}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Procesando...' : `Confirmar Orden y Pagar $${(totalPrice - discountAmount).toFixed(2)}`}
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
          
          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', border: '1px dashed #cbd5e1' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Ticket size={18} /> ¿Tienes un cupón?
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                value={couponInput}
                onChange={e=>setCouponInput(e.target.value)}
                placeholder="Código"
                style={{ flex: 1, padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid #cbd5e1' }}
                disabled={!!validCoupon}
              />
              {!validCoupon ? (
                <button onClick={handleValidateCoupon} disabled={validatingCoupon || !couponInput} style={{ padding: '0.5rem 1rem', backgroundColor: '#0f172a', color: 'white', borderRadius: '0.25rem', border: 'none', cursor: 'pointer' }}>
                  {validatingCoupon ? '...' : 'Aplicar'}
                </button>
              ) : (
                <button onClick={() => { setValidCoupon(null); setDiscountAmount(0); setCouponInput(''); }} style={{ padding: '0.5rem 1rem', backgroundColor: '#ef4444', color: 'white', borderRadius: '0.25rem', border: 'none', cursor: 'pointer' }}>
                  Quitar
                </button>
              )}
            </div>
            {validCoupon && <p style={{ color: '#10b981', fontSize: '0.875rem', marginTop: '0.5rem' }}>Cupón aplicado: {validCoupon.discountType === 'percentage' ? `-${validCoupon.discountValue}%` : `-$${validCoupon.discountValue}`}</p>}
          </div>
          
          <div className={styles.summaryTotal} style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: 'normal', color: '#64748b' }}>
              <span>Subtotal</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#10b981' }}>
                <span>Descuento</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', fontSize: '1.25rem', fontWeight: 'bold' }}>
              <span>Total a Pagar</span>
              <span>${(totalPrice - discountAmount).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
