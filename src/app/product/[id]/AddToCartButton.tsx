"use client";
import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import styles from './page.module.css';

export default function AddToCartButton({ productId }: { productId: number }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    
    setAdding(true);
    await addToCart(productId, quantity);
    setAdding(false);
  };

  return (
    <div className={styles.actionSection}>
      <div className={styles.quantitySelector}>
        <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={16} /></button>
        <span>{quantity}</span>
        <button onClick={() => setQuantity(quantity + 1)}><Plus size={16} /></button>
      </div>
      
      <button 
        className={styles.addBtn}
        onClick={handleAdd}
        disabled={adding}
      >
        <ShoppingCart size={20} />
        {adding ? 'Agregando...' : 'Agregar al Carrito'}
      </button>
    </div>
  );
}
