'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Users, Calendar, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatRelativeTime } from '@/lib/utils';

export default function RoommateIssueDetailPage() {
    const router = useRouter();
    const params = useParams();
    const issueId = params.id as string;

    const [issue, setIssue] = React.useState<any>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const fetchIssue = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://localhost:5000/api/roommate-issues/${issueId}`);
                const data = await response.json();

                if (data.success) {
                    setIssue(data.data);
                } else {
                    setError(data.message || 'Failed to fetch issue details');
                }
            } catch (err) {
                setError('Failed to connect to server');
                console.error('Error fetching issue:', err);
            } finally {
                setLoading(false);
            }
        };

        if (issueId) {
            fetchIssue();
        }
    }, [issueId]);

    const getCategoryColor = (category: string) => {
        const colors: Record<string, string> = {
            cleanliness: 'bg-orange-100 text-orange-800 border-orange-200',
            noise: 'bg-red-100 text-red-800 border-red-200',
            privacy: 'bg-purple-100 text-purple-800 border-purple-200',
            sharing: 'bg-blue-100 text-blue-800 border-blue-200',
            behavior: 'bg-pink-100 text-pink-800 border-pink-200',
            other: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return colors[category] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'resolved':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'in_progress':
                return <Clock className="w-5 h-5 text-blue-600" />;
            case 'escalated':
                return <AlertCircle className="w-5 h-5 text-red-600" />;
            default:
                return <AlertCircle className="w-5 h-5 text-orange-600" />;
        }
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                    <p className="text-slate-600 mt-4">Loading issue details...</p>
                </div>
            </div>
        );
    }

    if (error || !issue) {
        return (
            <div className="max-w-4xl mx-auto">
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                    <p className="text-red-600">{error || 'Issue not found'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Back Button */}
            <Button variant="ghost" onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Issues
            </Button>

            {/* Issue Header */}
            <Card>
                <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                            {getStatusIcon(issue.status)}
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">
                                    {issue.issue_category.charAt(0).toUpperCase() + issue.issue_category.slice(1)} Issue
                                </h1>
                                <p className="text-sm text-slate-600 mt-1">
                                    Raised {formatRelativeTime(new Date(issue.created_at))}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(issue.issue_category)}`}>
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
                    </div>

                    {/* Issue Description */}
                    <div className="mt-6">
                        <h2 className="text-sm font-medium text-slate-700 mb-2">Description</h2>
                        <p className="text-slate-900 leading-relaxed">{issue.description}</p>
                    </div>

                    {/* Metadata */}
                    <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-slate-600 mb-1">Raised By</p>
                            <p className="font-medium text-slate-900">
                                {issue.raised_by?.email || issue.raised_by?.full_name || 'Unknown'}
                                {console.log('raised_by data:', issue.raised_by)}
                            </p>
                            {issue.raised_by?.room_number && (
                                <p className="text-sm text-slate-600">Room {issue.raised_by.room_number}</p>
                            )}
                        </div>
                        <div>
                            <p className="text-sm text-slate-600 mb-1">Created</p>
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                <p className="font-medium text-slate-900">
                                    {new Date(issue.created_at).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Escalation Info */}
                    {issue.escalated_to && (
                        <div className="mt-6 pt-6 border-t border-slate-200">
                            <div className="flex items-start gap-3 bg-orange-50 border border-orange-200 rounded-lg p-4">
                                <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-medium text-orange-900">Escalated to Authority</p>
                                    <p className="text-sm text-orange-700 mt-1">
                                        {issue.escalated_to?.full_name || issue.escalated_to?.email || 'Unknown'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Resolution Note */}
                    {issue.resolution_note && (
                        <div className="mt-6 pt-6 border-t border-slate-200">
                            <h2 className="text-sm font-medium text-slate-700 mb-2">Resolution Note</h2>
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <p className="text-green-900">{issue.resolution_note}</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Participants */}
            {issue.participants && issue.participants.length > 0 && (
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Users className="w-5 h-5 text-slate-600" />
                            <h2 className="text-lg font-semibold text-slate-900">
                                Participants ({issue.participants.length})
                            </h2>
                        </div>
                        <div className="space-y-3">
                            {issue.participants.map((participant: any) => (
                                <div key={participant._id} className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-slate-900">
                                            {participant.user_id?.email || participant.user_id?.full_name || 'Unknown'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
