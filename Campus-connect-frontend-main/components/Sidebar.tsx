'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    Search,
    Users,
    ShoppingBag,
    UserCircle,
    MessagesSquare,
    Bell,
    Trophy,
    HelpCircle,
    Megaphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Lost & Found', href: '/lost-found', icon: Search },
    { name: 'Activities', href: '/activities', icon: Users },
    { name: 'Food Requests', href: '/food-requests', icon: ShoppingBag },
    { name: 'Roommate Issues', href: '/roommate-issues', icon: MessagesSquare },
    { name: 'Notices', href: '/notices', icon: Megaphone },
    { name: 'Rewards', href: '/rewards', icon: Trophy },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user } = useAuthStore();

    return (
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
            <div className="flex-1 flex flex-col min-h-0">
                {/* Logo */}
                <div className="flex items-center h-16 px-6 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-lg">
                            CC
                        </div>
                        <span className="text-lg font-semibold text-slate-900">Campus Connect</span>
                    </div>
                </div>

                {/* User Info */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium">
                            {user?.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                                {user?.full_name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                                {user?.hostel_id?.name || 'No hostel assigned'}
                            </p>
                        </div>
                    </div>

                    {/* Reward Points */}
                    <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-amber-900">Reward Points</span>
                            <Trophy className="w-4 h-4 text-amber-600" />
                        </div>
                        <p className="text-2xl font-bold text-amber-900 mt-1">
                            {user?.reward_points || 0}
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors',
                                    isActive
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-700 hover:bg-slate-100'
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-3 border-t border-slate-200">
                    <Link
                        href="/profile"
                        className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <UserCircle className="w-5 h-5" />
                        Profile
                    </Link>
                </div>
            </div>
        </aside>
    );
}
