import api from './api';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  sku: string;
  categoryId?: number;
  Category?: { id: number; name: string; };
  createdAt?: string;
  updatedAt?: string;
}

export const getProducts = async (queryParams?: { search?: string; minPrice?: string; maxPrice?: string; sortBy?: string; categoryId?: string; }): Promise<Product[]> => {
  try {
    let url = '/products';
    if (queryParams) {
      const params = new URLSearchParams();
      if (queryParams.search) params.append('search', queryParams.search);
      if (queryParams.minPrice) params.append('minPrice', queryParams.minPrice);
      if (queryParams.maxPrice) params.append('maxPrice', queryParams.maxPrice);
      if (queryParams.sortBy) params.append('sortBy', queryParams.sortBy);
      if (queryParams.categoryId && queryParams.categoryId !== 'all') params.append('categoryId', queryParams.categoryId);
      
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
};

export const getProductById = async (id: number): Promise<Product | null> => {
  try {
    const response = await api.get(`/products/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    return null;
  }
};

// --- Admin Methods ---

export const createProduct = async (token: string, productData: any) => {
  const response = await api.post('/products', productData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updateProduct = async (token: string, id: number, productData: any) => {
  const response = await api.put(`/products/${id}`, productData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const deleteProduct = async (token: string, id: number) => {
  const response = await api.delete(`/products/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
