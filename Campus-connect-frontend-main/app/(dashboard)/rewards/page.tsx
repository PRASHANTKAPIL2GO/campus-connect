'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { rewardsApi, RewardTransaction } from '@/lib/api/rewards';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Trophy, TrendingUp, Clock, AlertCircle, Award, History } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const getReferenceTypeBadge = (type: string): 'success' | 'info' | 'warning' | 'default' => {
    switch (type) {
        case 'lost_found':
            return 'warning';
        case 'food_delivery':
            return 'info';
        case 'activity':
            return 'success';
        default:
            return 'default';
    }
};

const getReferenceTypeLabel = (type: string): string => {
    switch (type) {
        case 'lost_found':
            return 'Lost & Found';
        case 'food_delivery':
            return 'Food Delivery';
        case 'activity':
            return 'Activity';
        case 'manual':
            return 'Manual';
        default:
            return 'Other';
    }
};

export default function RewardsPage() {
    const { user } = useAuthStore();

    const { data: transactionData, isLoading } = useQuery({
        queryKey: ['reward-transactions', user?._id],
        queryFn: () => rewardsApi.getTransactions(user?._id || ''),
        enabled: !!user?._id,
    });

    const transactions = transactionData?.data?.transactions || [];
    const totalEarned = transactionData?.data?.totalEarned || 0;
    const totalRedeemed = transactions
        .filter((t: RewardTransaction) => t.points < 0)
        .reduce((sum: number, t: RewardTransaction) => sum + Math.abs(t.points), 0);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Rewards & Points</h1>
                <p className="text-slate-600 mt-2">
                    Track your reward points and see how you've earned them
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Current Balance</p>
                                <p className="text-3xl font-bold text-slate-900 mt-2">
                                    {user?.reward_points || 0}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">Reward Points</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                                <Trophy className="w-6 h-6 text-amber-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Total Earned</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    +{totalEarned}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">All Time</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Reputation Score</p>
                                <p className="text-3xl font-bold text-purple-600 mt-2">
                                    {user?.reputation_score || 0}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">Lifetime Score</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
                                <Award className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Transaction History */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <History className="w-5 h-5 text-slate-600" />
                        <CardTitle>Transaction History</CardTitle>
                    </div>
                    <CardDescription>
                        Complete history of your reward points earned and redeemed
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center py-12 text-slate-500">
                            <div className="animate-pulse flex flex-col items-center gap-3">
                                <History className="w-12 h-12 text-slate-300" />
                                <p>Loading transaction history...</p>
                            </div>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="text-center py-12 text-slate-500">
                            <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                            <p className="font-medium">No transactions yet</p>
                            <p className="text-sm mt-1">
                                Start helping others to earn reward points!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {transactions.map((transaction: RewardTransaction) => (
                                <div
                                    key={transaction._id}
                                    className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                                >
                                    <div className="flex items-start gap-4 flex-1">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${transaction.points > 0
                                                    ? 'bg-green-50'
                                                    : 'bg-red-50'
                                                }`}
                                        >
                                            {transaction.points > 0 ? (
                                                <TrendingUp className="w-5 h-5 text-green-600" />
                                            ) : (
                                                <Trophy className="w-5 h-5 text-red-600" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-900">
                                                {transaction.reason}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant={getReferenceTypeBadge(transaction.reference_type)}>
                                                    {getReferenceTypeLabel(transaction.reference_type)}
                                                </Badge>
                                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {formatDistanceToNow(new Date(transaction.created_at), {
                                                        addSuffix: true,
                                                    })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right ml-4">
                                        <p
                                            className={`text-lg font-bold ${transaction.points > 0
                                                    ? 'text-green-600'
                                                    : 'text-red-600'
                                                }`}
                                        >
                                            {transaction.points > 0 ? '+' : ''}
                                            {transaction.points}
                                        </p>
                                        <p className="text-xs text-slate-500">points</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
