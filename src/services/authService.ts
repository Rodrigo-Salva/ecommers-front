import api from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const register = async (name: string, email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

export const getProfile = async (token: string): Promise<User> => {
  const response = await api.get('/auth/profile', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data.user;
};

export const updateProfile = async (token: string, data: { name: string, avatarUrl: string }): Promise<User> => {
  const response = await api.put('/auth/profile', data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.user;
};
