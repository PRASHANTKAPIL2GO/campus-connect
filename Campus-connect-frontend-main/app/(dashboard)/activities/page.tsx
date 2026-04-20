'use client';

import React from 'react';
import Link from 'next/link';
import { Plus, Users as UsersIcon, Calendar, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDateTime } from '@/lib/utils';


export default function ActivitiesPage() {
    const [activities, setActivities] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchActivities = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('http://localhost:5000/api/activities');
                const data = await response.json();

                if (data.success) {
                    setActivities(data.data);
                } else {
                    setError(data.message || 'Failed to fetch activities');
                }
            } catch (err) {
                setError('Failed to connect to server');
                console.error('Error fetching activities:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Activities</h1>
                    <p className="text-slate-600 mt-1">Join group activities and make friends</p>
                </div>
                <Link href="/activities/create">
                    <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Create Activity
                    </Button>
                </Link>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                    <p className="text-slate-600 mt-4">Loading activities...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {!loading && !error && activities.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-slate-600 mb-6">No activities available</p>
                    <Link href="/activities/create">
                        <Button>Create Activity</Button>
                    </Link>
                </div>
            )}

            {!loading && !error && activities.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activities.map((activity) => (
                        <Link key={activity._id} href={`/activities/${activity._id}`}>
                            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <Badge variant="info">{activity.activity_type}</Badge>
                                        <Badge variant={activity.status === 'open' ? 'success' : 'default'}>
                                            {activity.status}
                                        </Badge>
                                    </div>
                                    <h3 className="font-semibold text-slate-900 mb-3">{activity.title}</h3>

                                    <div className="space-y-2 text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            {formatDateTime(activity.activity_time)}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4" />
                                            {activity.location}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <UsersIcon className="w-4 h-4" />
                                            {activity.current_participants}/{activity.max_participants} participants
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-slate-100">
                                        <p className="text-xs text-slate-500">
                                            Created by {activity.creator_id.full_name}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
