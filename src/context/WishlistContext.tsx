"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getWishlist, toggleWishlistItem, WishlistItem } from '@/services/wishlistService';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  wishlistProductIds: Set<number>;
  toggleWishlist: (productId: number) => Promise<void>;
  isLoading: boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistItems: [],
  wishlistProductIds: new Set(),
  toggleWishlist: async () => {},
  isLoading: false,
});

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuth();
  const { showNotification } = useNotification();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [wishlistProductIds, setWishlistProductIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (token) {
      loadWishlist();
    } else {
      setWishlistItems([]);
      setWishlistProductIds(new Set());
    }
  }, [token]);

  const loadWishlist = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const items = await getWishlist(token);
      setWishlistItems(items);
      setWishlistProductIds(new Set(items.map(item => item.productId)));
    } catch (error) {
      console.error("Error loading wishlist", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleWishlist = async (productId: number) => {
    if (!token) {
      showNotification('Inicia sesión para guardar favoritos', 'error');
      return;
    }
    
    // Optimistic UI update
    const newSet = new Set(wishlistProductIds);
    if (newSet.has(productId)) {
      newSet.delete(productId);
    } else {
      newSet.add(productId);
    }
    setWishlistProductIds(newSet);

    try {
      const response = await toggleWishlistItem(token, productId);
      if (response.action === 'added') {
        showNotification('Añadido a favoritos', 'success');
      } else {
        showNotification('Eliminado de favoritos', 'info');
      }
      await loadWishlist(); // Sync with backend
    } catch (error) {
      // Revert optimistic update
      await loadWishlist();
      showNotification('Error al actualizar favoritos', 'error');
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, wishlistProductIds, toggleWishlist, isLoading }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
