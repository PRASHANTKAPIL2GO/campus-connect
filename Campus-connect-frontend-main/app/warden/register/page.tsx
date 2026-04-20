'use client';

import React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Shield, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

interface RegisterForm {
    college_email: string;
    password: string;
    confirm_password: string;
    full_name: string;
}

export default function WardenRegisterPage() {
    const router = useRouter();
    const { setAuth, token } = useAuthStore();
    const [isLoading, setIsLoading] = React.useState(false);

    // Redirect if already logged in
    React.useEffect(() => {
        if (token) {
            router.replace('/warden/dashboard');
        }
    }, [token, router]);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<RegisterForm>();

    const password = watch('password');

    const onSubmit = async (data: RegisterForm) => {
        setIsLoading(true);
        try {
            // Admin role ID from backend
            const WARDEN_ROLE_ID = '698db49a886a869ed691e45e';

            const response = await authApi.register({
                college_email: data.college_email,
                password: data.password,
                full_name: data.full_name,
                role_id: WARDEN_ROLE_ID,
            });

            if (!response.success || !response.data) {
                toast.error(response.message || 'Registration failed');
                setIsLoading(false);
                return;
            }

            const { user, token, refreshToken } = response.data;

            setAuth(user, token, refreshToken);
            toast.success('Admin account created successfully!');

            // Redirect to admin dashboard
            router.push('/warden/dashboard');
        } catch (error: any) {
            console.error('Registration error:', error);
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-slate-100 px-4 py-12">
            <div className="w-full max-w-md">
                {/* Back to Landing */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-sm">Back to home</span>
                </Link>

                {/* Logo and Title */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-600 text-white mb-4">
                        <Shield className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Warden Registration</h1>
                    <p className="text-slate-600">Create your administrative account</p>
                </div>

                {/* Register Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="Warden Name"
                            {...register('full_name', {
                                required: 'Full name is required',
                            })}
                            error={errors.full_name?.message}
                        />

                        <Input
                            label="Official Email"
                            type="email"
                            placeholder="warden@college.edu"
                            {...register('college_email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Please enter a valid email',
                                },
                            })}
                            error={errors.college_email?.message}
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Create a strong password"
                            {...register('password', {
                                required: 'Password is required',
                                minLength: {
                                    value: 6,
                                    message: 'Password must be at least 6 characters',
                                },
                            })}
                            error={errors.password?.message}
                        />

                        <Input
                            label="Confirm Password"
                            type="password"
                            placeholder="Re-enter your password"
                            {...register('confirm_password', {
                                required: 'Please confirm your password',
                                validate: (value) =>
                                    value === password || 'Passwords do not match',
                            })}
                            error={errors.confirm_password?.message}
                        />

                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-sm text-purple-800">
                            ℹ️ For authorized hostel wardens only
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-purple-600 hover:bg-purple-700"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                'Create admin Account'
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-600">
                            Already have a admin account?{' '}
                            <Link
                                href="/warden/login"
                                className="font-medium text-purple-600 hover:text-purple-700"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
