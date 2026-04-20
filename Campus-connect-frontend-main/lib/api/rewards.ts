import axiosInstance from '../axios';

export interface RewardTransaction {
  _id: string;
  user_id: string;
  points: number;
  reason: string;
  reference_type: 'food_delivery' | 'lost_found' | 'activity' | 'manual' | 'other';
  reference_id?: string;
  created_at: string;
}

export interface TransactionHistory {
  transactions: RewardTransaction[];
  totalEarned: number;
}

export interface LeaderboardUser {
  _id: string;
  full_name: string;
  hostel_id: {
    _id: string;
    hostel_name: string;
  };
  batch: string;
  reward_points: number;
  reputation_score: number;
}

export const rewardsApi = {
  getTransactions: async (userId: string) => {
    const response = await axiosInstance.get(`/rewards/transactions/${userId}`);
    return response.data;
  },

  getLeaderboard: async (sortBy: 'points' | 'reputation' = 'points', limit: number = 10) => {
    const response = await axiosInstance.get('/rewards/leaderboard', {
      params: { sortBy, limit }
    });
    return response.data;
  },

  redeemPoints: async (data: {
    user_id: string;
    points: number;
    stall_id?: string;
    description: string;
  }) => {
    const response = await axiosInstance.post('/rewards/redeem', data);
    return response.data;
  },
};
