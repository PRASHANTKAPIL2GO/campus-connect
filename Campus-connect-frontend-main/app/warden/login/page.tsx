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

interface LoginForm {
    college_email: string;
    password: string;
}

export default function WardenLoginPage() {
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
        formState: { errors },
    } = useForm<LoginForm>();

    const onSubmit = async (data: LoginForm) => {
        setIsLoading(true);
        try {
            const response = await authApi.login(data);

            if (!response.success || !response.data) {
                toast.error(response.message || 'Login failed');
                setIsLoading(false);
                return;
            }

            const { user, token, refreshToken } = response.data;

            // Check if user is a warden (role names are lowercase in database)
            if (user.role_id?.role_name !== 'warden' && user.role_id?.role_name !== 'admin') {
                toast.error('This login page is for wardens only. Please use the student login if you are a student.');
                setIsLoading(false);
                return;
            }

            setAuth(user, token, refreshToken);
            toast.success('Welcome back, Warden!');

            // Redirect to warden dashboard
            router.push('/warden/dashboard');
        } catch (error: any) {
            console.error('Login error:', error);
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-slate-100 px-4">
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
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Warden Login</h1>
                    <p className="text-slate-600">Access hostel management tools</p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <Input
                            label="Email"
                            type="email"
                            placeholder="warden@college.edu"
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
                            className="w-full bg-purple-600 hover:bg-purple-700"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign in as Warden'
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-600">
                            Need a admin account?{' '}
                            <Link
                                href="/warden/register"
                                className="font-medium text-purple-600 hover:text-purple-700"
                            >
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="text-center text-xs text-slate-500 mt-6">
                    For authorized hostel admins only
                </p>
            </div>
        </div>
    );
}
