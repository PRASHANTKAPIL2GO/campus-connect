'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Building2, Shield, Users, TrendingUp, Bell, Lock, CheckCircle, UserCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function LandingPage() {
    const router = useRouter();
    const { user, token } = useAuthStore();
    const [isHydrated, setIsHydrated] = React.useState(false);

    // Wait for zustand to hydrate from localStorage
    React.useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Redirect logged-in users to their respective dashboards (only after hydration)
    React.useEffect(() => {
        if (isHydrated && token && user && user.role_id) {
            const roleName = user.role_id.role_name?.toLowerCase();
            if (roleName === 'student') {
                router.push('/dashboard');
            } else if (roleName === 'warden' || roleName === 'admin') {
                router.push('/warden/dashboard');
            }
        }
    }, [token, user, router, isHydrated]);

    // Show loading during hydration or while redirecting
    if (!isHydrated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                    <p className="mt-4 text-slate-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Don't show landing page to logged-in users (show loading instead)
    if (token && user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                    <p className="mt-4 text-slate-600">Redirecting...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
            {/* Header */}
            <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
                                <Building2 className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-slate-900">Campus Connect</h1>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                <div className="text-center mb-16">
                    <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
                        Your Hostel Community,
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Connected</span>
                    </h2>
                    <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
                        A comprehensive platform for hostel management and student collaboration.
                        Connect, share, and thrive in your campus community.
                    </p>
                </div>

                {/* Role Selection Cards */}
                <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {/* Student Card */}
                    <div className="group relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
                        <div className="relative bg-white rounded-2xl shadow-lg border border-slate-200 p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Users className="w-8 h-8 text-blue-600" />
                            </div>

                            <h3 className="text-2xl font-bold text-slate-900 mb-3">I'm a Student</h3>
                            <p className="text-slate-600 mb-6 leading-relaxed">
                                Join your hostel community, collaborate on activities, request services, and stay connected with peers.
                            </p>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Organize group activities and events</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Lost & found item management</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Food delivery coordination</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Earn rewards for helping others</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Link
                                    href="/student/register"
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all text-center shadow-md hover:shadow-lg"
                                >
                                    Register as Student
                                </Link>
                                <Link
                                    href="/student/login"
                                    className="w-full border-2 border-slate-200 text-slate-700 py-3 px-6 rounded-lg font-semibold hover:bg-slate-50 transition-all text-center"
                                >
                                    Student Login
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Warden Card */}
                    <div className="group relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
                        <div className="relative bg-white rounded-2xl shadow-lg border border-slate-200 p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Shield className="w-8 h-8 text-purple-600" />
                            </div>

                            <h3 className="text-2xl font-bold text-slate-900 mb-3">I'm a Warden</h3>
                            <p className="text-slate-600 mb-6 leading-relaxed">
                                Manage your hostel efficiently, verify students, monitor activities, and maintain a safe community.
                            </p>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Verify and manage students</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Monitor hostel activities</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Post notices and announcements</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-slate-700">Address student concerns</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Link
                                    href="/warden/register"
                                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all text-center shadow-md hover:shadow-lg"
                                >
                                    Register as Admin
                                </Link>
                                <Link
                                    href="/warden/login"
                                    className="w-full border-2 border-slate-200 text-slate-700 py-3 px-6 rounded-lg font-semibold hover:bg-slate-50 transition-all text-center"
                                >
                                    Admin Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="bg-white border-t border-slate-200 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h3 className="text-3xl font-bold text-slate-900 mb-4">Why Choose Campus Connect?</h3>
                        <p className="text-slate-600 max-w-2xl mx-auto">
                            Built specifically for hostel communities with features that matter most
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center p-6">
                            <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Lock className="w-7 h-7 text-blue-600" />
                            </div>
                            <h4 className="text-lg font-semibold text-slate-900 mb-2">Secure & Private</h4>
                            <p className="text-slate-600 text-sm">
                                College email verification and admin approval ensure only verified members access your community
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <TrendingUp className="w-7 h-7 text-green-600" />
                            </div>
                            <h4 className="text-lg font-semibold text-slate-900 mb-2">Reward System</h4>
                            <p className="text-slate-600 text-sm">
                                Earn points for helping others and contributing to the community
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Bell className="w-7 h-7 text-purple-600" />
                            </div>
                            <h4 className="text-lg font-semibold text-slate-900 mb-2">Real-time Updates</h4>
                            <p className="text-slate-600 text-sm">
                                Stay informed with instant notifications about activities, notices, and community events
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 text-white py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p className="text-slate-400">
                        © 2026 Campus Connect. Your Hostel Community Platform.
                    </p>
                </div>
            </footer>
        </div>
    );
}
