
import { apiRequest } from './api';

export const getCurrentUser = async () => {
  const response = await apiRequest('/auth/me');

  return {
    ...response.data?.user,
    role: response.data?.role || null,
  };
};
