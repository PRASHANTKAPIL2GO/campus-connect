'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, MapPin, Users as UsersIcon, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { activitiesApi } from '@/lib/api/features';
import { formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';

export default function ActivityDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const [activity, setActivity] = React.useState<any>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [isJoining, setIsJoining] = React.useState(false);

    const activityId = params.id as string;

    React.useEffect(() => {
        const fetchActivity = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await activitiesApi.getById(activityId);
                if (response.success) {
                    setActivity(response.data);
                } else {
                    setError(response.message || 'Failed to fetch activity');
                }
            } catch (err: any) {
                setError('Failed to load activity details');
                console.error('Error fetching activity:', err);
            } finally {
                setLoading(false);
            }
        };

        if (activityId) {
            fetchActivity();
        }
    }, [activityId]);

    const handleJoinActivity = async () => {
        if (!user?._id) {
            toast.error('You must be logged in to join an activity');
            return;
        }

        setIsJoining(true);
        try {
            await activitiesApi.join(activityId, user._id);
            toast.success('Successfully joined the activity!');
            // Refresh activity data
            const response = await activitiesApi.getById(activityId);
            if (response.success) {
                setActivity(response.data);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to join activity');
        } finally {
            setIsJoining(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                <p className="text-slate-600 mt-4">Loading activity...</p>
            </div>
        );
    }

    if (error || !activity) {
        return (
            <div className="max-w-2xl">
                <Link href="/activities" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Activities
                </Link>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center mt-4">
                    <p className="text-red-600">{error || 'Activity not found'}</p>
                </div>
            </div>
        );
    }

    const isCreator = user?._id === activity.creator_id?._id;
    const isFull = activity.current_participants >= activity.max_participants;
    const canJoin = !isCreator && !isFull && activity.status === 'open';

    return (
        <div className="max-w-4xl">
            <div className="mb-6">
                <Link href="/activities" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Activities
                </Link>
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{activity.title}</h1>
                        <p className="text-slate-600 mt-1">
                            Created by {activity.creator_id?.full_name || 'Unknown'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Badge variant="info">{activity.activity_type}</Badge>
                        <Badge variant={activity.status === 'open' ? 'success' : 'default'}>
                            {activity.status}
                        </Badge>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Details */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600 whitespace-pre-wrap">{activity.description}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-slate-900">Date & Time</p>
                                    <p className="text-sm text-slate-600">{formatDateTime(activity.activity_time)}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-slate-900">Location</p>
                                    <p className="text-sm text-slate-600">{activity.location}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <UsersIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-slate-900">Participants</p>
                                    <p className="text-sm text-slate-600">
                                        {activity.current_participants} / {activity.max_participants} joined
                                    </p>
                                    {activity.required_participants && (
                                        <p className="text-xs text-slate-500 mt-1">
                                            Minimum required: {activity.required_participants}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Join Activity</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isCreator && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <p className="text-sm text-blue-700">You created this activity</p>
                                </div>
                            )}

                            {!isCreator && activity.status === 'closed' && (
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                                    <p className="text-sm text-slate-600">This activity is closed</p>
                                </div>
                            )}

                            {!isCreator && isFull && activity.status === 'open' && (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                    <p className="text-sm text-amber-700">This activity is full</p>
                                </div>
                            )}

                            {canJoin && (
                                <Button
                                    onClick={handleJoinActivity}
                                    disabled={isJoining}
                                    className="w-full"
                                >
                                    {isJoining ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Joining...
                                        </>
                                    ) : (
                                        'Join Activity'
                                    )}
                                </Button>
                            )}

                            <div className="pt-4 border-t border-slate-200">
                                <h4 className="text-sm font-medium text-slate-900 mb-2">Activity Info</h4>
                                <div className="space-y-2 text-sm text-slate-600">
                                    <div className="flex justify-between">
                                        <span>Type:</span>
                                        <span className="font-medium capitalize">{activity.activity_type}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Status:</span>
                                        <span className="font-medium capitalize">{activity.status}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Privacy:</span>
                                        <span className="font-medium">{activity.is_private ? 'Private' : 'Public'}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Organizer</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                                    <span className="text-sm font-medium text-slate-700">
                                        {activity.creator_id?.full_name?.charAt(0) || 'U'}
                                    </span>
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900">{activity.creator_id?.full_name || 'Unknown'}</p>
                                    <p className="text-xs text-slate-500">{activity.creator_id?.email || ''}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
