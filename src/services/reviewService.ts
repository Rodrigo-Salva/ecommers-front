import api from './api';
import { User } from './authService'; // Note: authService might not have User exported, let's just define it inline

export interface Review {
  id: number;
  rating: number;
  comment: string | null;
  userId: number;
  productId: number;
  createdAt: string;
  User?: {
    id: number;
    name: string;
    email: string;
  };
}

export const getProductReviews = async (productId: number): Promise<Review[]> => {
  const response = await api.get(`/reviews/${productId}`);
  return response.data;
};

export const createReview = async (token: string, productId: number, rating: number, comment: string): Promise<Review> => {
  const response = await api.post(`/reviews/${productId}`, { rating, comment }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.review;
};
