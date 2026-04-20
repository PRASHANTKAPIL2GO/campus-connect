'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export default function CreateFoodRequestPage() {
    const router = useRouter();
    const { user } = useAuthStore();
    const [loading, setLoading] = React.useState(false);
    const [stalls, setStalls] = React.useState<any[]>([]);
    const [formData, setFormData] = React.useState({
        stall_id: '',
        item_name: '',
        quantity: 1,
        service_charge: 10
    });

    // Fetch available food stalls on mount
    React.useEffect(() => {
        const fetchStalls = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/food-stalls');
                const data = await response.json();
                if (data.success && data.data.length > 0) {
                    setStalls(data.data);
                    setFormData(prev => ({ ...prev, stall_id: data.data[0]._id }));
                }
            } catch (error) {
                console.error('Error fetching stalls:', error);
            }
        };
        fetchStalls();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user?._id) {
            toast.error('You must be logged in to create a food request');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/food-requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    requester_id: user._id,
                    ...formData
                })
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Food request created successfully!');
                router.push('/food-requests');
            } else {
                toast.error(data.message || 'Failed to create food request');
            }
        } catch (error) {
            console.error('Error creating food request:', error);
            toast.error('Failed to create food request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Request Food Delivery</h1>
                <p className="text-slate-600 mt-1">Get food delivered to your hostel room</p>
            </div>

            <Card>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Food Stall *
                            </label>
                            <select
                                value={formData.stall_id}
                                onChange={(e) => setFormData({ ...formData, stall_id: e.target.value })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            >
                                {stalls.length > 0 ? (
                                    stalls.map((stall) => (
                                        <option key={stall._id} value={stall._id}>
                                            {stall.name} - {stall.location}
                                        </option>
                                    ))
                                ) : (
                                    <option value="">Loading stalls...</option>
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Item Name *
                            </label>
                            <input
                                type="text"
                                value={formData.item_name}
                                onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                                placeholder="e.g., Chicken Biryani, Masala Dosa"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Quantity *
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={formData.quantity}
                                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Service Charge (₹) *
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="5"
                                value={formData.service_charge}
                                onChange={(e) => setFormData({ ...formData, service_charge: parseFloat(e.target.value) })}
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400"
                                required
                            />
                            <p className="text-xs text-slate-500 mt-1">
                                Amount you're willing to pay someone to deliver this food
                            </p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h3 className="font-medium text-blue-900 mb-2">How it works:</h3>
                            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                                <li>Your request will be visible to other students</li>
                                <li>Someone will accept and bring your food</li>
                                <li>Pay them the service charge upon delivery</li>
                                <li>Both of you earn reward points!</li>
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
                            <Button type="submit" disabled={loading || stalls.length === 0} className="flex-1">
                                {loading ? 'Creating...' : 'Create Request'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
