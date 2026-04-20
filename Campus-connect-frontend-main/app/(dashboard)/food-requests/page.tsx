'use client';

import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';


export default function FoodRequestsPage() {
    const { user } = useAuthStore();
    const [requests, setRequests] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [acceptingId, setAcceptingId] = React.useState<string | null>(null);
    const [activeFilter, setActiveFilter] = React.useState<'all' | 'my-requests' | 'accepted'>('all');

    React.useEffect(() => {
        fetchRequests();
    }, [activeFilter, user?._id]);

    const fetchRequests = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = 'http://localhost:5000/api/food-requests';
            const params = new URLSearchParams();

            if (activeFilter === 'my-requests' && user?._id) {
                params.append('requester_id', user._id);
            } else if (activeFilter === 'accepted' && user?._id) {
                params.append('accepted_by', user._id);
            }

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (data.success) {
                setRequests(data.data);
            } else {
                setError(data.message || 'Failed to fetch food requests');
            }
        } catch (err) {
            setError('Failed to connect to server');
            console.error('Error fetching food requests:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptRequest = async (requestId: string) => {
        if (!user?._id) {
            toast.error('You must be logged in to accept requests');
            return;
        }

        setAcceptingId(requestId);
        try {
            const response = await fetch(`http://localhost:5000/api/food-requests/${requestId}/accept`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    accepted_by: user._id
                })
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Food request accepted successfully!');
                fetchRequests(); // Refresh the list
            } else {
                toast.error(data.message || 'Failed to accept request');
            }
        } catch (err) {
            console.error('Error accepting request:', err);
            toast.error('Failed to accept request');
        } finally {
            setAcceptingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Food Requests</h1>
                    <p className="text-slate-600 mt-1">Request or deliver food with service charge</p>
                </div>
                <Link href="/food-requests/create">
                    <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Create Request
                    </Button>
                </Link>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                <button
                    onClick={() => setActiveFilter('all')}
                    className={`px-4 py-2 font-medium transition-colors ${activeFilter === 'all'
                            ? 'text-slate-900 border-b-2 border-slate-900'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                >
                    All Requests
                </button>
                <button
                    onClick={() => setActiveFilter('my-requests')}
                    className={`px-4 py-2 font-medium transition-colors ${activeFilter === 'my-requests'
                            ? 'text-slate-900 border-b-2 border-slate-900'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                >
                    My Requests
                </button>
                <button
                    onClick={() => setActiveFilter('accepted')}
                    className={`px-4 py-2 font-medium transition-colors ${activeFilter === 'accepted'
                            ? 'text-slate-900 border-b-2 border-slate-900'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                >
                    Accepted by Me
                </button>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                    <p className="text-slate-600 mt-4">Loading food requests...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {!loading && !error && requests.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-slate-600 mb-6">No food requests available</p>
                    <Link href="/food-requests/create">
                        <Button>Create Request</Button>
                    </Link>
                </div>
            )}

            {!loading && !error && requests.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {requests.map((request) => (
                        <Card key={request._id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <Badge variant={
                                        request.status === 'pending' ? 'warning' :
                                            request.status === 'accepted' ? 'info' :
                                                request.status === 'delivered' ? 'success' : 'default'
                                    }>
                                        {request.status}
                                    </Badge>
                                    <span className="text-sm font-semibold text-green-600">₹{request.service_charge}</span>
                                </div>
                                <h3 className="font-semibold text-slate-900 mb-2">
                                    {request.quantity}x {request.item_name}
                                </h3>
                                <p className="text-sm text-slate-600 mb-4">
                                    {request.stall_id?.name || 'Unknown Stall'}
                                </p>
                                <div className="text-xs text-slate-500 mb-4">
                                    Requested by {request.requester_id?.email || request.requester_id?.full_name || 'Unknown'}
                                    {!request.requester_id && console.log('Missing requester_id:', request)}
                                </div>
                                {request.status === 'pending' && request.requester_id?._id !== user?._id && (
                                    <Button
                                        size="sm"
                                        className="w-full"
                                        onClick={() => handleAcceptRequest(request._id)}
                                        disabled={acceptingId === request._id}
                                    >
                                        {acceptingId === request._id ? 'Accepting...' : 'Accept Request'}
                                    </Button>
                                )}
                                {request.status === 'pending' && request.requester_id?._id === user?._id && (
                                    <Button size="sm" className="w-full" variant="outline" disabled>
                                        Your Request
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
