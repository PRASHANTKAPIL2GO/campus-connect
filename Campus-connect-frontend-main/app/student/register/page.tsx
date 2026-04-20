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

interface RegisterForm {
    college_email: string;
    password: string;
    confirm_password: string;
    full_name: string;
}

export default function StudentRegisterPage() {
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
        watch,
        formState: { errors },
    } = useForm<RegisterForm>();

    const password = watch('password');

    const onSubmit = async (data: RegisterForm) => {
        setIsLoading(true);
        try {
            // Student role ID from backend
            const STUDENT_ROLE_ID = '698db49a886a869ed691e45d';

            const response = await authApi.register({
                college_email: data.college_email,
                password: data.password,
                full_name: data.full_name,
                role_id: STUDENT_ROLE_ID,
            });

            if (!response.success || !response.data) {
                toast.error(response.message || 'Registration failed');
                setIsLoading(false);
                return;
            }

            const { user, token, refreshToken } = response.data;

            setAuth(user, token, refreshToken);

            // Check verification status
            if (!user.is_verified) {
                toast.success('Account created! Pending admin verification.');
            } else {
                toast.success('Account created successfully!');
            }

            //  Redirect to dashboard
            router.push('/dashboard');
        } catch (error: any) {
            console.error('Registration error:', error);
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 px-4 py-12">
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
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Student Registration</h1>
                    <p className="text-slate-600">Join your hostel community</p>
                </div>

                {/* Register Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="John Doe"
                            {...register('full_name', {
                                required: 'Full name is required',
                            })}
                            error={errors.full_name?.message}
                        />

                        <Input
                            label="College Email"
                            type="email"
                            placeholder="your.email@college.edu"
                            {...register('college_email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Please enter a valid college email',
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

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                            ℹ️ Your account will be pending verification by a warden
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                'Create Student Account'
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-600">
                            Already have an account?{' '}
                            <Link
                                href="/student/login"
                                className="font-medium text-blue-600 hover:text-blue-700"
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
