'use client';

import React from 'react';
import Link from 'next/link';
import { Plus, Bell, Calendar, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDateTime } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

export default function NoticesPage() {
    const [notices, setNotices] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [filterType, setFilterType] = React.useState('all');
    const { user } = useAuthStore();

    // Check if user is a warden
    const isWarden = user?.role_id?.role_name === 'warden';

    React.useEffect(() => {
        const fetchNotices = async () => {
            setLoading(true);
            setError(null);
            try {
                let url = 'http://localhost:5000/api/notices';
                if (filterType !== 'all') url += `?notice_type=${filterType}`;

                const response = await fetch(url);
                const data = await response.json();

                if (data.success) {
                    setNotices(data.data);
                } else {
                    setError(data.message || 'Failed to fetch notices');
                }
            } catch (err) {
                setError('Failed to connect to server');
                console.error('Error fetching notices:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchNotices();
    }, [filterType]);

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'alert':
                return <AlertTriangle className="w-5 h-5" />;
            case 'event':
                return <Calendar className="w-5 h-5" />;
            default:
                return <Bell className="w-5 h-5" />;
        }
    };

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            announcement: 'bg-blue-500',
            event: 'bg-purple-500',
            maintenance: 'bg-yellow-500',
            alert: 'bg-red-500',
            general: 'bg-gray-500',
            other: 'bg-slate-500'
        };
        return colors[type] || 'bg-slate-500';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Notices & Announcements</h1>
                    <p className="text-slate-600 mt-1">Stay updated with hostel information</p>
                </div>
                {/* Only show create button for wardens */}
                {isWarden && (
                    <Link href="/notices/create">
                        <Button className="gap-2">
                            <Plus className="w-4 h-4" />
                            Post Notice
                        </Button>
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="flex gap-4 flex-wrap">
                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                >
                    <option value="all">All Types</option>
                    <option value="announcement">Announcements</option>
                    <option value="event">Events</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="alert">Alerts</option>
                    <option value="general">General</option>
                </select>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                    <p className="text-slate-600 mt-4">Loading notices...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {/* Notices List */}
            {!loading && !error && notices.length > 0 && (
                <div className="space-y-4">
                    {notices.map((notice) => (
                        <Card key={notice._id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex gap-4">
                                    <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${getTypeColor(notice.notice_type)} bg-opacity-10 flex items-center justify-center text-${notice.notice_type === 'alert' ? 'red' : notice.notice_type === 'event' ? 'purple' : 'blue'}-600`}>
                                        {getTypeIcon(notice.notice_type)}
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h3 className="text-lg font-semibold text-slate-900 mb-1">
                                                    {notice.title}
                                                    {notice.is_official && (
                                                        <Badge variant="default" className="ml-2 text-xs">Official</Badge>
                                                    )}
                                                </h3>
                                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                                    <span>{notice.posted_by?.full_name || 'Unknown'}</span>
                                                    <span>•</span>
                                                    <span>{formatDateTime(new Date(notice.created_at))}</span>
                                                    {notice.expiry_date && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="text-orange-600">
                                                                Expires: {formatDateTime(new Date(notice.expiry_date))}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <Badge variant={
                                                notice.notice_type === 'alert' ? 'error' :
                                                    notice.notice_type === 'event' ? 'info' : 'default'
                                            }>
                                                {notice.notice_type}
                                            </Badge>
                                        </div>

                                        <p className="text-slate-700 whitespace-pre-wrap">
                                            {notice.content}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && notices.length === 0 && (
                <div className="text-center py-12">
                    <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No notices found</h3>
                    <p className="text-slate-600 mb-6">
                        There are no active notices at the moment
                    </p>
                </div>
            )}
        </div>
    );
}
