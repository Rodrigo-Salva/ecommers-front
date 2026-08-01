import api from './api';

export interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  userId: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export const checkout = async (token: string, shippingAddress: string): Promise<Order> => {
  const response = await api.post('/order/checkout', { shippingAddress }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.order;
};

export const getMyOrders = async (token: string): Promise<Order[]> => {
  const response = await api.get('/order/my-orders', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

// --- Admin Methods ---

export const getAllOrdersAdmin = async (token: string): Promise<Order[]> => {
  const response = await api.get('/admin/orders', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
