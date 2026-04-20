'use client';

import React from 'react';
import Link from 'next/link';
import { Plus, Users as UsersIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatRelativeTime } from '@/lib/utils';

export default function RoommateIssuesPage() {
    const [issues, setIssues] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [filterCategory, setFilterCategory] = React.useState('all');
    const [filterStatus, setFilterStatus] = React.useState('all');

    React.useEffect(() => {
        const fetchIssues = async () => {
            setLoading(true);
            setError(null);
            try {
                let url = 'http://localhost:5000/api/roommate-issues?';
                if (filterCategory !== 'all') url += `category=${filterCategory}&`;
                if (filterStatus !== 'all') url += `status=${filterStatus}`;

                const response = await fetch(url);
                const data = await response.json();

                if (data.success) {
                    setIssues(data.data);
                } else {
                    setError(data.message || 'Failed to fetch issues');
                }
            } catch (err) {
                setError('Failed to connect to server');
                console.error('Error fetching issues:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchIssues();
    }, [filterCategory, filterStatus]);

    const getCategoryColor = (category: string) => {
        const colors: Record<string, string> = {
            cleanliness: 'bg-orange-100 text-orange-800',
            noise: 'bg-red-100 text-red-800',
            privacy: 'bg-purple-100 text-purple-800',
            sharing: 'bg-blue-100 text-blue-800',
            behavior: 'bg-pink-100 text-pink-800',
            other: 'bg-gray-100 text-gray-800'
        };
        return colors[category] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Hostelmate Issues</h1>
                    <p className="text-slate-600 mt-1">Resolve roommate concerns collaboratively</p>
                </div>
                <Link href="/roommate-issues/create">
                    <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Raise Issue
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <div className="flex gap-4 flex-wrap">
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                >
                    <option value="all">All Categories</option>
                    <option value="cleanliness">Cleanliness</option>
                    <option value="noise">Noise</option>
                    <option value="privacy">Privacy</option>
                    <option value="sharing">Sharing</option>
                    <option value="behavior">Behavior</option>
                    <option value="other">Other</option>
                </select>

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="escalated">Escalated</option>
                </select>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                    <p className="text-slate-600 mt-4">Loading issues...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {/* Issues Grid */}
            {!loading && !error && issues.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {issues.map((issue) => (
                        <Link key={issue._id} href={`/roommate-issues/${issue._id}`}>
                            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(issue.issue_category)}`}>
                                            {issue.issue_category}
                                        </span>
                                        <Badge variant={
                                            issue.status === 'resolved' ? 'success' :
                                                issue.status === 'escalated' ? 'error' :
                                                    issue.status === 'in_progress' ? 'info' : 'warning'
                                        }>
                                            {issue.status.replace('_', ' ')}
                                        </Badge>
                                    </div>

                                    <p className="text-sm text-slate-700 mb-4 line-clamp-3">
                                        {issue.description}
                                    </p>

                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <UsersIcon className="w-4 h-4" />
                                            <span>{issue.participant_count || 0} involved</span>
                                        </div>
                                        <span className="text-slate-500 text-xs">
                                            {formatRelativeTime(new Date(issue.created_at))}
                                        </span>
                                    </div>

                                    {issue.escalated_to && (
                                        <div className="mt-3 pt-3 border-t border-slate-100">
                                            <p className="text-xs text-orange-600 flex items-center gap-1">
                                                <AlertCircle className="w-3 h-3" />
                                                Escalated to authority
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && issues.length === 0 && (
                <div className="text-center py-12">
                    <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No issues found</h3>
                    <p className="text-slate-600 mb-6">
                        No hostelmate issues have been raised yet
                    </p>
                    <Link href="/roommate-issues/create">
                        <Button>Raise an Issue</Button>
                    </Link>
                </div>
            )}
        </div>
    );
}
