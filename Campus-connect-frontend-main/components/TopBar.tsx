'use client';

import React from 'react';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { toast } from 'sonner';

interface TopBarProps {
    onMenuClick?: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
    const router = useRouter();
    const { user, logout, refreshToken } = useAuthStore();
    const [showNotifications, setShowNotifications] = React.useState(false);

    const handleLogout = async () => {
        try {
            if (refreshToken) {
                await authApi.logout(refreshToken);
            }
            logout();
            router.push('/');
        } catch (error) {
            logout();
            router.push('/');
        }
    };

    return (
        <header className="sticky top-0 z-10 h-16 bg-white border-b border-slate-200">
            <div className="h-full px-4 lg:px-6 flex items-center justify-between">
                {/* Mobile menu button */}
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                    <Menu className="w-6 h-6 text-slate-700" />
                </button>

                {/* Search or Title */}
                <div className="flex-1 px-4">
                    <h1 className="text-xl font-semibold text-slate-900">
                        Welcome to Campus Connect
                    </h1>
                </div>

                {/* Right side actions */}
                <div className="flex items-center gap-2">
                    {/* Notifications */}
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                        <Bell className="w-5 h-5 text-slate-700" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                    </button>

                    {/* Logout */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        className="gap-2"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden sm:inline">Logout</span>
                    </Button>
                </div>
            </div>
        </header>
    );
}
