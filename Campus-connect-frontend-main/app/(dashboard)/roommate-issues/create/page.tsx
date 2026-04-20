'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export default function CreateIssuePage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const [loading, setLoading] = React.useState(false);
    const [formData, setFormData] = React.useState({
        issue_category: 'cleanliness',
        description: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user?._id) {
            toast.error('You must be logged in to raise an issue');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/roommate-issues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    raised_by: user._id,
                    ...formData
                })
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Issue raised successfully!');
                router.push('/roommate-issues');
            } else {
                toast.error(data.message || 'Failed to create issue');
            }
        } catch (error) {
            console.error('Error creating issue:', error);
            toast.error('Failed to create issue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Raise Hostelmate Issue</h1>
                <p className="text-slate-600 mt-1">Describe your concern to find a resolution</p>
            </div>

            <Card>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Issue Category
                            </label>
                            <select
                                value={formData.issue_category}
                                onChange={(e) => setFormData({ ...formData, issue_category: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            >
                                <option value="cleanliness">Cleanliness</option>
                                <option value="noise">Noise</option>
                                <option value="privacy">Privacy</option>
                                <option value="sharing">Sharing</option>
                                <option value="behavior">Behavior</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Describe the issue in detail. Be respectful and factual..."
                                rows={6}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            />
                            <p className="text-xs text-slate-500 mt-2">
                                This will be shared with others facing similar issues to find a collaborative solution.
                            </p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h3 className="font-medium text-blue-900 mb-2">Resolution Process:</h3>
                            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                                <li>Your issue will be posted for others to see</li>
                                <li>Students with similar concerns can join the discussion</li>
                                <li>Try to resolve through mutual understanding first</li>
                                <li>If unresolved, you can escalate to hostel authorities</li>
                            </ol>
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
                                {loading ? 'Submitting...' : 'Submit Issue'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
