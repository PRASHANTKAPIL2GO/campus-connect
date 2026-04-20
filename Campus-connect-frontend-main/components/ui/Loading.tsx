'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Loading({ className }: { className?: string }) {
    return (
        <div className={cn('flex items-center justify-center p-8', className)}>
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
    );
}

export function LoadingSkeleton({ className }: { className?: string }) {
    return (
        <div className={cn('animate-pulse rounded-lg bg-slate-200', className)} />
    );
}
