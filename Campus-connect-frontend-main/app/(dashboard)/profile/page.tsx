'use client';

import React from 'react';
import { Award, TrendingUp, Calendar, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatRelativeTime } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import axiosInstance from '@/lib/axios';

export default function ProfilePage() {
    const { user } = useAuthStore();
    const [profile, setProfile] = React.useState<any>(null);
    const [rewards, setRewards] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchProfile = async () => {
            if (!user?._id) {
                setError('User not authenticated');
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            try {
                // Fetch profile
                const profileRes = await axiosInstance.get(`/profile/${user._id}`);
                const profileData = profileRes.data;

                if (profileData.success) {
                    setProfile(profileData.data);
                } else {
                    setError(profileData.message || 'Failed to fetch profile');
                    return;
                }

                // Fetch reward transactions
                const rewardsRes = await axiosInstance.get(`/profile/${user._id}/rewards`);
                const rewardsData = rewardsRes.data;

                if (rewardsData.success) {
                    setRewards(rewardsData.data);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to connect to server');
                console.error('Error fetching profile:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [user?._id]);

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                <p className="text-slate-600 mt-4">Loading profile...</p>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <p className="text-red-600">{error || 'Profile not found'}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
                    <p className="text-slate-600 mt-1">View your information</p>
                </div>
                <Button variant="outline">Edit Profile</Button>
            </div>


            {/* Profile Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Personal Information</h2>
                        <div className="space-y-3">
                            <div>
                                <p className="text-sm text-slate-600">Full Name</p>
                                <p className="text-slate-900 font-medium">{user?.full_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600">Email</p>
                                <p className="text-slate-900 font-medium">{user?.college_email}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600">Hostel</p>
                                <p className="text-slate-900 font-medium">{user?.hostel_id?.name || 'No hostel assigned'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600">Room Number</p>
                                <p className="text-slate-900 font-medium">{user?.room_number || 'Not specified'}</p>
                            </div>

                            <div>
                                <p className="text-sm text-slate-600">Status</p>
                                <Badge variant={profile.is_verified ? 'success' : 'warning'}>
                                    {profile.is_verified ? 'Verified' : 'Pending Verification'}
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Reward Transactions</h2>
                        <div className="space-y-3">
                            {rewards.length > 0 ? (
                                rewards.slice(0, 5).map((reward) => (
                                    <div key={reward._id} className="flex items-center justify-between py-2 border-b border-slate-100">
                                        <div>
                                            <p className="text-sm text-slate-900">{reward.reason}</p>
                                            <p className="text-xs text-slate-500">{formatRelativeTime(new Date(reward.created_at))}</p>
                                        </div>
                                        <span className={`font-semibold ${reward.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {reward.points > 0 ? '+' : ''}{reward.points}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-slate-500">No reward transactions yet</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
