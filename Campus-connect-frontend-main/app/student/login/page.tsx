'use client';

import React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Users, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

interface LoginForm {
    college_email: string;
    password: string;
}

export default function StudentLoginPage() {
    const router = useRouter();
    const { setAuth, token } = useAuthStore();
    const [isLoading, setIsLoading] = React.useState(false);

    // Redirect if already logged in
    React.useEffect(() => {
        if (token) {
            router.replace('/dashboard');
        }
    }, [token, router]);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginForm>();

    const onSubmit = async (data: LoginForm) => {
        setIsLoading(true);
        try {
            const response = await authApi.login(data);

            // Backend returns: { success: true, data: { user, token, refreshToken } }
            if (!response.success || !response.data) {
                toast.error(response.message || 'Login failed');
                setIsLoading(false);
                return;
            }

            const { user, token, refreshToken } = response.data;

            // Check if user is a student (role names are lowercase in database)
            if (user.role_id?.role_name !== 'student') {
                toast.error('This login page is for students only. Please use the warden login if you are a warden.');
                setIsLoading(false);
                return;
            }

            setAuth(user, token, refreshToken);
            toast.success('Welcome back!');

            // Redirect to dashboard
            router.push('/dashboard');
        } catch (error: any) {
            console.error('Login error:', error);
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 px-4">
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
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 text-white mb-4">
                        <Users className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Student Login</h1>
                    <p className="text-slate-600">Sign in to access your hostel community</p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <Input
                            label="College Email"
                            type="email"
                            placeholder="your.email@college.edu"
                            {...register('college_email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Invalid email address',
                                },
                            })}
                            error={errors.college_email?.message}
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            {...register('password', {
                                required: 'Password is required',
                            })}
                            error={errors.password?.message}
                        />

                        <Button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign in'
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-600">
                            Don't have an account?{' '}
                            <Link
                                href="/student/register"
                                className="font-medium text-blue-600 hover:text-blue-700"
                            >
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="text-center text-xs text-slate-500 mt-6">
                    Only verified college students can access this platform
                </p>
            </div>
        </div>
    );
}
