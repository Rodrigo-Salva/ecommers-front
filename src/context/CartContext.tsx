"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { CartItem, getMyCart, addToCart as apiAddToCart, removeCartItem as apiRemoveCartItem } from '@/services/cartService';

interface CartContextType {
  items: CartItem[];
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const { showNotification } = useNotification();
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (token) {
      getMyCart(token)
        .then(data => setItems(data))
        .catch(err => console.error("Error cargando carrito:", err));
    } else {
      setItems([]);
    }
  }, [token]);

  const addToCart = async (productId: number, quantity = 1) => {
    if (!token) {
      showNotification('Inicia sesión para añadir al carrito', 'warning');
      return;
    }
    try {
      await apiAddToCart(token, productId, quantity);
      const updatedItems = await getMyCart(token);
      setItems(updatedItems);
      showNotification('Producto añadido al carrito', 'success');
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Error al añadir producto al carrito';
      showNotification(errorMsg, 'error');
    }
  };

  const removeFromCart = async (itemId: number) => {
    if (!token) return;
    try {
      await apiRemoveCartItem(token, itemId);
      const updatedItems = await getMyCart(token);
      setItems(updatedItems);
      showNotification('Producto eliminado del carrito', 'info');
    } catch (err: any) {
      showNotification('Error al eliminar producto del carrito', 'error');
    }
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = items.reduce((acc, item) => acc + (item.quantity * (item.Product?.price || 0)), 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart debe usarse dentro de un CartProvider');
  }
  return context;
};
