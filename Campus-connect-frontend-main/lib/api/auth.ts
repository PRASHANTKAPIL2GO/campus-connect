import axiosInstance from '../axios';

export interface LoginCredentials {
  college_email: string;
  password: string;
}

export interface RegisterData {
  college_email: string;
  password: string;
  full_name: string;
  role_id: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
  },

  register: async (data: RegisterData) => {
    const response = await axiosInstance.post('/auth/register', data);
    return response.data;
  },

  getMe: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  logout: async (refreshToken: string) => {
    const response = await axiosInstance.post('/auth/logout', { refreshToken });
    return response.data;
  },

  refreshToken: async (refreshToken: string) => {
    const response = await axiosInstance.post('/auth/refresh', { refreshToken });
    return response.data;
  },
};
