import axiosInstance from '../axios';

export interface WardenStats {
  totalStudents: number;
  pendingVerifications: number;
  verifiedStudents: number;
  verificationRate: string;
}

export interface Student {
  _id: string;
  college_email: string;
  full_name: string;
  hostel_id?: {
    _id: string;
    hostel_name: string;
    location: string;
  };
  room_number?: string;
  batch?: string;
  is_verified: boolean;
  reward_points: number;
  reputation_score: number;
  created_at: string;
}

export const wardenApi = {
  getStats: async () => {
    const response = await axiosInstance.get('/warden/stats');
    return response.data;
  },

  getStudents: async (params?: {
    verified?: boolean;
    search?: string;
    limit?: number;
    skip?: number;
  }) => {
    const response = await axiosInstance.get('/warden/students', { params });
    return response.data;
  },

  getPendingStudents: async () => {
    const response = await axiosInstance.get('/warden/students/pending');
    return response.data;
  },

  verifyStudent: async (studentId: string) => {
    const response = await axiosInstance.put(`/warden/students/${studentId}/verify`);
    return response.data;
  },

  unverifyStudent: async (studentId: string) => {
    const response = await axiosInstance.put(`/warden/students/${studentId}/unverify`);
    return response.data;
  },

  bulkVerify: async (studentIds: string[]) => {
    const response = await axiosInstance.put('/warden/students/verify/bulk', { studentIds });
    return response.data;
  },
};
