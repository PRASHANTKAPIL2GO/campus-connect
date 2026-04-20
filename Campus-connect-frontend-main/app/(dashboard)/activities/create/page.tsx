'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { activitiesApi } from '@/lib/api/features';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';

interface ActivityForm {
    title: string;
    description: string;
    activity_type: string;
    location: string;
    activity_time: string;
    max_participants: number;
}

export default function CreateActivityPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = React.useState(false);
    const { user } = useAuthStore();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ActivityForm>();

    const onSubmit = async (data: ActivityForm) => {
        setIsLoading(true);
        try {
            if (!user?._id) {
                toast.error('You must be logged in to create an activity');
                return;
            }

            await activitiesApi.create({
                ...data,
                creator_id: user._id,
            });
            toast.success('Activity created successfully!');
            router.push('/activities');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create activity');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl">
            <div className="mb-6">
                <Link href="/activities" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Activities
                </Link>
                <h1 className="text-3xl font-bold text-slate-900">Create Activity</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Activity Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <Input
                            label="Title *"
                            placeholder="e.g., Cricket Match"
                            {...register('title', { required: 'Title is required' })}
                            error={errors.title?.message}
                        />

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Description *
                            </label>
                            <textarea
                                {...register('description', { required: 'Description is required' })}
                                rows={4}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                                placeholder="Describe the activity..."
                            />
                            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Activity Type *
                            </label>
                            <select
                                {...register('activity_type', { required: 'Type is required' })}
                                className="w-full h-10 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                            >
                                <option value="">Select type</option>
                                <option value="sports">Sports</option>
                                <option value="study">Study</option>
                                <option value="gaming">Gaming</option>
                                <option value="entertainment">Entertainment</option>
                                <option value="food">Food</option>
                                <option value="other">Other</option>
                            </select>
                            {errors.activity_type && <p className="mt-1 text-xs text-red-500">{errors.activity_type.message}</p>}
                        </div>

                        <Input
                            label="Location *"
                            placeholder="e.g., Ground A"
                            {...register('location', { required: 'Location is required' })}
                            error={errors.location?.message}
                        />

                        <Input
                            label="Date & Time *"
                            type="datetime-local"
                            {...register('activity_time', { required: 'Date and time is required' })}
                            error={errors.activity_time?.message}
                        />

                        <Input
                            label="Max Participants *"
                            type="number"
                            placeholder="e.g., 12"
                            {...register('max_participants', {
                                required: 'Max participants is required',
                                min: { value: 2, message: 'Minimum 2 participants required' },
                            })}
                            error={errors.max_participants?.message}
                        />

                        <div className="flex gap-4 pt-4">
                            <Button type="submit" disabled={isLoading} className="flex-1">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    'Create Activity'
                                )}
                            </Button>
                            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
