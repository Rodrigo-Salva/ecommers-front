import api from './api';

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  Product?: {
    id: number;
    name: string;
    price: number;
    imageUrl: string;
    categoryId?: number;
  };
}

export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
}

export const getMyCart = async (token: string): Promise<CartItem[]> => {
  const response = await api.get('/cart', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.CartItems || response.data.items || [];
};

export const addToCart = async (token: string, productId: number, quantity: number = 1) => {
  const response = await api.post('/cart/add', { productId, quantity }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updateCartItem = async (token: string, itemId: number, quantity: number) => {
  const response = await api.put(`/cart/item/${itemId}`, { quantity }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const removeCartItem = async (token: string, itemId: number) => {
  const response = await api.delete(`/cart/item/${itemId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
