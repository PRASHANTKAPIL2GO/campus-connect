'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/store/authStore';

const queryClient = new QueryClient();

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { token } = useAuthStore();
    const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
    const [isHydrated, setIsHydrated] = React.useState(false);

    // Wait for zustand to hydrate from localStorage
    React.useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Client-side auth check (only after hydration)
    React.useEffect(() => {
        if (isHydrated && !token) {
            router.replace('/');
        }
    }, [token, router, isHydrated]);

    // Don't render if not authenticated or not hydrated yet
    if (!isHydrated || !token) {
        return null;
    }

    return (
        <QueryClientProvider client={queryClient}>
            <div className="min-h-screen bg-slate-50">
                <Sidebar />

                <div className="lg:pl-64">
                    <TopBar onMenuClick={() => setMobileSidebarOpen(true)} />

                    <main className="py-6 px-4 lg:px-8">
                        <div className="max-w-7xl mx-auto">
                            {children}
                        </div>
                    </main>
                </div>
            </div>

            <Toaster position="top-right" richColors />
        </QueryClientProvider>
    );
}
