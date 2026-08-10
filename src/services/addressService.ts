import api from './api';

export interface Address {
  id: number;
  userId?: number;
  label: string;
  street: string;
  city: string;
  district?: string;
  zipCode?: string;
  isDefault?: boolean;
}

export const getMyAddresses = async (token: string): Promise<Address[]> => {
  const response = await api.get('/addresses', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const addAddress = async (token: string, addressData: Partial<Address>): Promise<Address> => {
  const response = await api.post('/addresses', addressData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
