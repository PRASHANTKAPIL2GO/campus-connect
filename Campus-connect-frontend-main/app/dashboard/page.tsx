'use client';

import React from 'react';
import Link from 'next/link';
import {
    Search,
    Users,
    ShoppingBag,
    MessagesSquare,
    Trophy,
    Plus,
    TrendingUp,
    Clock,
    CheckCircle,
    Bell,
    Package,
    AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api/dashboard';
import { formatDistanceToNow } from 'date-fns';

const quickActions = [
    {
        title: 'Lost & Found',
        description: 'Post lost or found items',
        icon: Search,
        href: '/lost-found/create',
        color: 'bg-blue-50 text-blue-600',
    },
    {
        title: 'Create Activity',
        description: 'Plan group activities',
        icon: Users,
        href: '/activities/create',
        color: 'bg-green-50 text-green-600',
    },
    {
        title: 'Food Request',
        description: 'Request food delivery',
        icon: ShoppingBag,
        href: '/food-requests/create',
        color: 'bg-orange-50 text-orange-600',
    },
    {
        title: 'Report Issue',
        description: 'Roommate concerns',
        icon: MessagesSquare,
        href: '/roommate-issues/create',
        color: 'bg-purple-50 text-purple-600',
    },
];

const getActivityIcon = (type: string) => {
    switch (type) {
        case 'activity':
            return Users;
        case 'notice':
            return Bell;
        case 'lost-found':
            return Package;
        default:
            return Clock;
    }
};

const getActivityBadgeVariant = (type: string): 'info' | 'success' | 'warning' | 'default' => {
    switch (type) {
        case 'activity':
            return 'success';
        case 'notice':
            return 'info';
        case 'lost-found':
            return 'warning';
        default:
            return 'default';
    }
};

export default function DashboardPage() {
    const { user } = useAuthStore();

    // Fetch dashboard stats
    const { data: statsData, isLoading: statsLoading } = useQuery({
        queryKey: ['dashboard-stats', user?._id],
        queryFn: () => dashboardApi.getStats(user?._id),
        refetchInterval: 30000, // Refetch every 30 seconds
    });

    // Fetch recent activity
    const { data: activityData, isLoading: activityLoading } = useQuery({
        queryKey: ['dashboard-recent-activity'],
        queryFn: () => dashboardApi.getRecentActivity(5),
        refetchInterval: 30000,
    });

    const stats = statsData?.data || {};
    const recentActivities = activityData?.data || [];

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">
                    Welcome back, {user?.full_name?.split(' ')[0]}!
                </h1>
                <p className="text-slate-600 mt-2">
                    Here's what's happening in your hostel community
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Link href="/rewards">
                    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-600">Reward Points</p>
                                    <p className="text-3xl font-bold text-slate-900 mt-2">
                                        {user?.reward_points || 0}
                                    </p>
                                </div>
                                <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Trophy className="w-6 h-6 text-amber-600" />
                                </div>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
                                <TrendingUp className="w-4 h-4" />
                                <span>Keep helping others!</span>
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Active Activities</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">
                                    {statsLoading ? (
                                        <span className="text-slate-400">...</span>
                                    ) : (
                                        stats.activeActivities || 0
                                    )}
                                </p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
                                <Users className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Food Requests</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">
                                    {statsLoading ? (
                                        <span className="text-slate-400">...</span>
                                    ) : (
                                        stats.openFoodRequests || 0
                                    )}
                                </p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center">
                                <ShoppingBag className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Reputation Score</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">
                                    {user?.reputation_score || 0}
                                </p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
                                <CheckCircle className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickActions.map((action) => (
                        <Link key={action.title} href={action.href}>
                            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                                <CardContent className="pt-6">
                                    <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                        <action.icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-semibold text-slate-900 mb-1">{action.title}</h3>
                                    <p className="text-sm text-slate-600">{action.description}</p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Activity */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-slate-900">Recent Activity</h2>
                    <Button variant="ghost" size="sm">View All</Button>
                </div>

                <Card>
                    <CardContent className="p-6">
                        {activityLoading ? (
                            <div className="text-center py-8 text-slate-500">
                                Loading recent activity...
                            </div>
                        ) : recentActivities.length === 0 ? (
                            <div className="text-center py-8 text-slate-500">
                                <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                                <p>No recent activity to show</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentActivities.map((item: any) => {
                                    const Icon = getActivityIcon(item.type);
                                    return (
                                        <div key={item._id} className="flex items-start gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                                <Icon className="w-5 h-5 text-slate-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-slate-900">
                                                    {item.title}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {item.creator && `by ${item.creator} · `}
                                                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                                                </p>
                                            </div>
                                            <Badge variant={getActivityBadgeVariant(item.type)}>
                                                {item.type === 'lost-found' ? 'Lost & Found' : item.type}
                                            </Badge>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
