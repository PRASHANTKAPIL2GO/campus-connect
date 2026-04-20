import axiosInstance from '../axios';

export const lostFoundApi = {
  getAll: async (filters?: { post_type?: string; status?: string }) => {
    const response = await axiosInstance.get('/lost-found', { params: filters });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await axiosInstance.get(`/lost-found/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await axiosInstance.post('/lost-found', data);
    return response.data;
  },

  submitClaim: async (postId: string, data: any) => {
    const response = await axiosInstance.post(`/lost-found/${postId}/claims`, data);
    return response.data;
  },

  confirmClaim: async (claimId: string) => {
    const response = await axiosInstance.put(`/lost-found/claims/${claimId}/confirm`);
    return response.data;
  },
};

export const activitiesApi = {
  getAll: async (filters?: { activity_type?: string; status?: string }) => {
    const response = await axiosInstance.get('/activities', { params: filters });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await axiosInstance.get(`/activities/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await axiosInstance.post('/activities', data);
    return response.data;
  },

  join: async (id: string, user_id: string) => {
    const response = await axiosInstance.post(`/activities/${id}/join`, { user_id });
    return response.data;
  },

  leave: async (id: string, user_id: string) => {
    const response = await axiosInstance.post(`/activities/${id}/leave`, { user_id });
    return response.data;
  },
};

export const foodRequestsApi = {
  getAll: async (filters?: { status?: string; stall_id?: string }) => {
    const response = await axiosInstance.get('/food-requests', { params: filters });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await axiosInstance.get(`/food-requests/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await axiosInstance.post('/food-requests', data);
    return response.data;
  },

  accept: async (id: string) => {
    const response = await axiosInstance.post(`/food-requests/${id}/accept`);
    return response.data;
  },

  confirmDelivery: async (id: string) => {
    const response = await axiosInstance.put(`/food-requests/${id}/confirm-delivery`);
    return response.data;
  },
};
