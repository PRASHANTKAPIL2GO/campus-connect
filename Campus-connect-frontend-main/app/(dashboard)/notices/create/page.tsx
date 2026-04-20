'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { AlertTriangle } from 'lucide-react';

export default function CreateNoticePage() {
    const router = useRouter();
    const [loading, setLoading] = React.useState(false);
    const { user, token } = useAuthStore();
    const [formData, setFormData] = React.useState({
        title: '',
        content: '',
        notice_type: 'general',
        expiry_date: '',
        is_official: false
    });

    // Check if user is a warden
    const isWarden = user?.role_id?.role_name === 'warden';

    // Redirect if not a warden
    React.useEffect(() => {
        if (user && !isWarden) {
            router.push('/notices');
        }
    }, [user, isWarden, router]);

    // Show unauthorized message if user is not a warden
    if (user && !isWarden) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <Card>
                    <CardContent className="p-12 text-center">
                        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
                        <p className="text-slate-600 mb-6">
                            Only wardens can post notices. Students can view notices but cannot create them.
                        </p>
                        <Button onClick={() => router.push('/notices')}>
                            Back to Notices
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/notices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    posted_by: user?._id || user?.id,
                    ...formData,
                    expiry_date: formData.expiry_date || null
                })
            });

            const data = await response.json();

            if (data.success) {
                router.push('/notices');
            } else {
                alert(data.message || 'Failed to create notice');
            }
        } catch (error) {
            console.error('Error creating notice:', error);
            alert('Failed to create notice');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Post Notice</h1>
                <p className="text-slate-600 mt-1">Share important information with the hostel community</p>
            </div>

            <Card>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Title *
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Enter notice title"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Notice Type *
                            </label>
                            <select
                                value={formData.notice_type}
                                onChange={(e) => setFormData({ ...formData, notice_type: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            >
                                <option value="general">General</option>
                                <option value="announcement">Announcement</option>
                                <option value="event">Event</option>
                                <option value="maintenance">Maintenance</option>
                                <option value="alert">Alert</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Content *
                            </label>
                            <textarea
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                placeholder="Enter the notice content..."
                                rows={8}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Expiry Date (Optional)
                            </label>
                            <input
                                type="datetime-local"
                                value={formData.expiry_date}
                                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                            />
                            <p className="text-xs text-slate-500 mt-1">
                                Leave empty for no expiration
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="is_official"
                                checked={formData.is_official}
                                onChange={(e) => setFormData({ ...formData, is_official: e.target.checked })}
                                className="w-4 h-4 text-slate-900 border-slate-300 rounded focus:ring-slate-400"
                            />
                            <label htmlFor="is_official" className="text-sm font-medium text-slate-700">
                                Mark as Official Notice
                            </label>
                        </div>

                        <div className="flex gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.back()}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading} className="flex-1">
                                {loading ? 'Posting...' : 'Post Notice'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
