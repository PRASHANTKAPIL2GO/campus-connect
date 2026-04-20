'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { lostFoundApi } from '@/lib/api/features';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';

interface LostFoundForm {
    post_type: 'lost' | 'found';
    title: string;
    description: string;
    location: string;
    incident_time: string;
    image_url?: string;
}

export default function CreateLostFoundPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = React.useState(false);
    const [imageUrl, setImageUrl] = React.useState<string>('');
    const { user } = useAuthStore();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LostFoundForm>({
        defaultValues: {
            post_type: 'lost',
        },
    });

    const onSubmit = async (data: LostFoundForm) => {
        setIsLoading(true);
        try {
            if (!user?._id) {
                toast.error('You must be logged in to create a post');
                return;
            }

            await lostFoundApi.create({
                ...data,
                user_id: user._id,
                image_url: imageUrl || undefined,
            });
            toast.success('Posted successfully!');
            router.push('/lost-found');
        } catch (error: any) {
            const message = error.response?.data?.message || 'Failed to create post';
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl">
            {/* Header */}
            <div className="mb-6">
                <Link href="/lost-found" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Lost & Found
                </Link>
                <h1 className="text-3xl font-bold text-slate-900">Post Item</h1>
                <p className="text-slate-600 mt-1">Help the community find lost items</p>
            </div>

            {/* Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Item Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {/* Type Selection */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-3">
                                Type *
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                <label className="relative flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer hover:border-slate-400 transition-colors has-[:checked]:border-slate-900 has-[:checked]:bg-slate-50">
                                    <input
                                        type="radio"
                                        value="lost"
                                        {...register('post_type', { required: true })}
                                        className="sr-only"
                                    />
                                    <span className="font-medium text-slate-900">Lost</span>
                                </label>
                                <label className="relative flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer hover:border-slate-400 transition-colors has-[:checked]:border-slate-900 has-[:checked]:bg-slate-50">
                                    <input
                                        type="radio"
                                        value="found"
                                        {...register('post_type', { required: true })}
                                        className="sr-only"
                                    />
                                    <span className="font-medium text-slate-900">Found</span>
                                </label>
                            </div>
                        </div>

                        <Input
                            label="Title *"
                            placeholder="e.g., Blue Water Bottle"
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
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                                placeholder="Provide details about the item..."
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
                            )}
                        </div>

                        <Input
                            label="Location *"
                            placeholder="e.g., Library, Common Room"
                            {...register('location', { required: 'Location is required' })}
                            error={errors.location?.message}
                        />

                        <Input
                            label="Date & Time *"
                            type="datetime-local"
                            {...register('incident_time', { required: 'Date and time is required' })}
                            error={errors.incident_time?.message}
                        />

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Image (Optional)
                            </label>
                            <ImageUpload value={imageUrl} onChange={setImageUrl} />
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Button type="submit" disabled={isLoading} className="flex-1">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Posting...
                                    </>
                                ) : (
                                    'Post Item'
                                )}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.back()}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
