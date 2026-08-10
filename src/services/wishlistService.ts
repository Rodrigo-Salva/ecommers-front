import api from './api';
import { Product } from './productService';

export interface WishlistItem {
  id: number;
  userId: number;
  productId: number;
  Product?: Product;
}

export const getWishlist = async (token: string): Promise<WishlistItem[]> => {
  const response = await api.get('/wishlist', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const toggleWishlistItem = async (token: string, productId: number): Promise<{ message: string, action: 'added'|'removed' }> => {
  const response = await api.post('/wishlist/toggle', { productId }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
