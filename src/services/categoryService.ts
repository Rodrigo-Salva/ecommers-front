import api from './api';

export interface Category {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get('/categories');
  return response.data;
};

export const getCategoryById = async (id: number): Promise<Category> => {
  const response = await api.get(`/categories/${id}`);
  return response.data;
};

// --- Admin Methods ---

export const updateCategory = async (token: string, id: number, data: any) => {
  const response = await api.put(`/categories/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const deleteCategory = async (token: string, id: number) => {
  const response = await api.delete(`/categories/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
