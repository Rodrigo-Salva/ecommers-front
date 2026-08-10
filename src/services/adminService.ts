import api from './api';

export interface AdminStats {
  sales: { date: string, total: number }[];
  topProducts: {
    productId: number;
    totalSold: number;
    Product: { name: string; imageUrl: string; price: number; stock: number; }
  }[];
  lowStock: { id: number; name: string; stock: number; imageUrl: string; }[];
}

export const getDashboardStats = async (token: string): Promise<AdminStats> => {
  const response = await api.get('/admin/stats', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
