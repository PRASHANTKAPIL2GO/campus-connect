import axiosInstance from '../axios';

export interface DashboardStats {
  activeActivities: number;
  openFoodRequests: number;
  recentLostFound: number;
  userActivities: number;
}

export interface RecentActivityItem {
  _id: string;
  title: string;
  type: 'activity' | 'notice' | 'lost-found';
  subtype: string;
  creator: string;
  createdAt: string;
}

export const dashboardApi = {
  getStats: async (userId?: string) => {
    const params = userId ? { userId } : {};
    const response = await axiosInstance.get('/dashboard/stats', { params });
    return response.data;
  },

  getRecentActivity: async (limit: number = 10) => {
    const response = await axiosInstance.get('/dashboard/recent-activity', {
      params: { limit }
    });
    return response.data;
  },
};
