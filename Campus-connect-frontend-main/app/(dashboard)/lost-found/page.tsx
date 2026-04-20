'use client';

import React from 'react';
import Link from 'next/link';
import { Plus, Search as SearchIcon, Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatRelativeTime } from '@/lib/utils';
import Image from 'next/image';

export default function LostFoundPage() {
    const [activeTab, setActiveTab] = React.useState<'lost' | 'found'>('lost');
    const [searchQuery, setSearchQuery] = React.useState('');
    const [posts, setPosts] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    // Fetch posts from API
    React.useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://localhost:5000/api/lost-found?type=${activeTab}`);
                const data = await response.json();

                if (data.success) {
                    setPosts(data.data);
                } else {
                    setError(data.message || 'Failed to fetch posts');
                }
            } catch (err) {
                setError('Failed to connect to server');
                console.error('Error fetching posts:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, [activeTab]);

    const filteredPosts = posts.filter((post) => {
        const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Lost & Found</h1>
                    <p className="text-slate-600 mt-1">Help find lost items and earn rewards</p>
                </div>
                <Link href="/lost-found/create">
                    <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Post Item
                    </Button>
                </Link>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('lost')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'lost'
                        ? 'border-slate-900 text-slate-900'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                        }`}
                >
                    Lost Items
                </button>
                <button
                    onClick={() => setActiveTab('found')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'found'
                        ? 'border-slate-900 text-slate-900'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                        }`}
                >
                    Found Items
                </button>
            </div>

            {/* Search */}
            <div className="flex gap-4">
                <div className="flex-1">
                    <div className="relative">
                        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                        />
                    </div>
                </div>
                <Button variant="outline" className="gap-2">
                    <Filter className="w-4 h-4" />
                    Filters
                </Button>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-slate-900"></div>
                    <p className="text-slate-600 mt-4">Loading posts...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {/* Posts Grid */}
            {!loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPosts.map((post) => (
                        <Link key={post._id} href={`/lost-found/${post._id}`}>
                            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                                {post.image_url && (
                                    <div className="relative w-full h-48 bg-slate-100 rounded-t-xl overflow-hidden">
                                        <Image src={post.image_url} alt={post.title} fill className="object-cover" />
                                    </div>
                                )}
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <Badge variant={post.post_type === 'lost' ? 'error' : 'success'}>
                                            {post.post_type === 'lost' ? 'Lost' : 'Found'}
                                        </Badge>
                                        <span className="text-xs text-slate-500">
                                            {formatRelativeTime(post.incident_time)}
                                        </span>
                                    </div>
                                    <h3 className="font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                                        {post.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                                        {post.description}
                                    </p>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500"> {post.location}</span>
                                        <span className="text-slate-600 font-medium">{post.user_id.full_name}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            {!loading && !error && filteredPosts.length === 0 && (
                <div className="text-center py-12">
                    <SearchIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No items found</h3>
                    <p className="text-slate-600 mb-6">
                        {activeTab === 'lost'
                            ? 'No lost items have been posted yet'
                            : 'No found items have been posted yet'}
                    </p>
                    <Link href="/lost-found/create">
                        <Button>Post an Item</Button>
                    </Link>
                </div>
            )}
        </div>
    );
}
