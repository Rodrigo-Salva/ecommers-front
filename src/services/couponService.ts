import api from './api';
import { Category } from './categoryService';
import { Product } from './productService';

export interface Coupon {
  id: number;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  validFrom: string;
  validUntil: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  categoryId?: number;
  productId?: number;
  Category?: Category;
  Product?: Product;
}

export const getCoupons = async (token: string): Promise<Coupon[]> => {
  const response = await api.get('/coupons', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const createCoupon = async (token: string, couponData: any): Promise<Coupon> => {
  const response = await api.post('/coupons', couponData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.coupon;
};

export const toggleCouponStatus = async (token: string, id: number): Promise<Coupon> => {
  const response = await api.patch(`/coupons/${id}/toggle`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.coupon;
};

export const deleteCoupon = async (token: string, id: number): Promise<void> => {
  await api.delete(`/coupons/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const validateCoupon = async (code: string, items: any[]): Promise<any> => {
  const response = await api.post('/coupons/validate', { code, items });
  return response.data;
};
