'use client';

import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { Shield, Users, CheckCircle, Clock, LogOut, Building2, Plus, Trash2, Edit, UtensilsCrossed, AlertCircle, Bell, Calendar, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface Stats {
    totalStudents: number;
    pendingVerifications: number;
    verifiedStudents: number;
    verificationRate: string;
}

interface Student {
    _id: string;
    full_name: string;
    college_email: string;
    hostel_id?: {
        _id: string;
        name: string;
        block: string;
    };
    room_number: string;
    batch: string;
    is_verified: boolean;
}

interface Hostel {
    _id: string;
    name: string;
    block: string;
    gender_type: string;
    total_rooms: number;
}

interface FoodStall {
    _id: string;
    name: string;
    location: string;
    is_active: boolean;
}

interface RoommateIssue {
    _id: string;
    raised_by?: {
        email: string;
        full_name?: string;
        room_number?: string;
    };
    issue_category: string;
    description: string;
    status: string;
    participant_count?: number;
    created_at: string;
    resolution_note?: string;
}

interface Notice {
    _id: string;
    title: string;
    content: string;
    notice_type: string;
    is_official: boolean;
    expiry_date?: string;
    created_at: string;
    posted_by?: {
        full_name: string;
    };
}

export default function WardenDashboardPage() {
    const { user, token, logout } = useAuthStore();
    const router = useRouter();
    const [isHydrated, setIsHydrated] = React.useState(false);
    const [stats, setStats] = React.useState<Stats | null>(null);
    const [students, setStudents] = React.useState<Student[]>([]);
    const [hostels, setHostels] = React.useState<Hostel[]>([]);
    const [foodStalls, setFoodStalls] = React.useState<FoodStall[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [activeTab, setActiveTab] = React.useState<'dashboard' | 'students' | 'hostels' | 'foodStalls' | 'hostelIssues' | 'notices'>('dashboard');

    // Hostel form state
    const [showHostelForm, setShowHostelForm] = React.useState(false);
    const [creatingHostel, setCreatingHostel] = React.useState(false);
    const [hostelForm, setHostelForm] = React.useState({
        name: '',
        block: '',
        gender_type: 'male',
        total_rooms: ''
    });

    // Food stall form state
    const [showFoodStallForm, setShowFoodStallForm] = React.useState(false);
    const [creatingFoodStall, setCreatingFoodStall] = React.useState(false);
    const [editingFoodStall, setEditingFoodStall] = React.useState<string | null>(null);
    const [foodStallForm, setFoodStallForm] = React.useState({
        name: '',
        location: '',
        is_active: true
    });

    // Hostel allocation state
    const [allocatingStudent, setAllocatingStudent] = React.useState<string | null>(null);
    const [allocationForm, setAllocationForm] = React.useState({
        hostel_id: '',
        room_number: ''
    });

    // Hostel issues state
    const [hostelIssues, setHostelIssues] = React.useState<RoommateIssue[]>([]);
    const [showResolveForm, setShowResolveForm] = React.useState<string | null>(null);
    const [resolutionNote, setResolutionNote] = React.useState('');
    const [updatingIssue, setUpdatingIssue] = React.useState<string | null>(null);

    // Notices state
    const [notices, setNotices] = React.useState<Notice[]>([]);
    const [showNoticeForm, setShowNoticeForm] = React.useState(false);
    const [creatingNotice, setCreatingNotice] = React.useState(false);
    const [editingNotice, setEditingNotice] = React.useState<string | null>(null);
    const [noticeForm, setNoticeForm] = React.useState({
        title: '',
        content: '',
        notice_type: 'general',
        is_official: false,
        expiry_date: ''
    });

    // Wait for zustand to hydrate from localStorage
    React.useEffect(() => {
        setIsHydrated(true);
    }, []);

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        router.push('/');
    };

    // Redirect if not logged in or not a warden (only after hydration)
    React.useEffect(() => {
        if (isHydrated) {
            if (!user) {
                router.push('/warden/login');
            } else if (user.role_id?.role_name !== 'warden' && user.role_id?.role_name !== 'admin') {
                toast.error('Access denied. Wardens only.');
                router.push('/');
            }
        }
    }, [user, router, isHydrated]);

    // Fetch dashboard data
    React.useEffect(() => {
        if (isHydrated && user && token) {
            fetchDashboardData();
        }
    }, [isHydrated, user, token]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch stats
            const statsRes = await fetch('http://localhost:5000/api/warden/stats', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats(statsData.data);
            }

            // Fetch pending students
            const studentsRes = await fetch('http://localhost:5000/api/warden/students/pending', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (studentsRes.ok) {
                const studentsData = await studentsRes.json();
                setStudents(studentsData.data);
            }

            // Fetch hostels
            const hostelsRes = await fetch('http://localhost:5000/api/warden/hostels', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (hostelsRes.ok) {
                const hostelsData = await hostelsRes.json();
                setHostels(hostelsData.data);
            }

            // Fetch food stalls
            const foodStallsRes = await fetch('http://localhost:5000/api/warden/food-stalls', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (foodStallsRes.ok) {
                const foodStallsData = await foodStallsRes.json();
                setFoodStalls(foodStallsData.data);
            }

            // Fetch hostel issues
            const issuesRes = await fetch('http://localhost:5000/api/warden/roommate-issues', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (issuesRes.ok) {
                const issuesData = await issuesRes.json();
                setHostelIssues(issuesData.data);
            }

            // Fetch notices
            const noticesRes = await fetch('http://localhost:5000/api/notices', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (noticesRes.ok) {
                const noticesData = await noticesRes.json();
                setNotices(noticesData.data);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };


    const handleVerifyStudent = async (studentId: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/warden/students/${studentId}/verify`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                toast.success('Student verified successfully');
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to verify student');
            }
        } catch (error) {
            toast.error('Failed to verify student');
        }
    };

    const handleCreateHostel = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingHostel(true);
        try {
            const res = await fetch('http://localhost:5000/api/warden/hostels', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...hostelForm,
                    total_rooms: parseInt(hostelForm.total_rooms)
                })
            });

            if (res.ok) {
                toast.success('Hostel created successfully');
                setShowHostelForm(false);
                setHostelForm({ name: '', block: '', gender_type: 'male', total_rooms: '' });
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to create hostel');
            }
        } catch (error) {
            toast.error('Failed to create hostel');
        } finally {
            setCreatingHostel(false);
        }
    };

    const handleAllocateHostel = async (studentId: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/warden/students/${studentId}/allocate-hostel`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(allocationForm)
            });

            if (res.ok) {
                toast.success('Hostel allocated successfully');
                setAllocatingStudent(null);
                setAllocationForm({ hostel_id: '', room_number: '' });
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to allocate hostel');
            }
        } catch (error) {
            toast.error('Failed to allocate hostel');
        }
    };

    const handleDeleteHostel = async (hostelId: string) => {
        if (!confirm('Are you sure you want to delete this hostel?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/warden/hostels/${hostelId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                toast.success('Hostel deleted successfully');
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to delete hostel');
            }
        } catch (error) {
            toast.error('Failed to delete hostel');
        }
    };

    const handleCreateFoodStall = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingFoodStall(true);
        try {
            const url = editingFoodStall
                ? `http://localhost:5000/api/warden/food-stalls/${editingFoodStall}`
                : 'http://localhost:5000/api/warden/food-stalls';
            const method = editingFoodStall ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(foodStallForm)
            });

            if (res.ok) {
                toast.success(editingFoodStall ? 'Food stall updated successfully' : 'Food stall created successfully');
                setShowFoodStallForm(false);
                setEditingFoodStall(null);
                setFoodStallForm({ name: '', location: '', is_active: true });
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to save food stall');
            }
        } catch (error) {
            toast.error('Failed to save food stall');
        } finally {
            setCreatingFoodStall(false);
        }
    };

    const handleEditFoodStall = (stall: FoodStall) => {
        setEditingFoodStall(stall._id);
        setFoodStallForm({
            name: stall.name,
            location: stall.location,
            is_active: stall.is_active
        });
        setShowFoodStallForm(true);
    };

    const handleDeleteFoodStall = async (stallId: string) => {
        if (!confirm('Are you sure you want to delete this food stall?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/warden/food-stalls/${stallId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                toast.success('Food stall deleted successfully');
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to delete food stall');
            }
        } catch (error) {
            toast.error('Failed to delete food stall');
        }
    };

    // Notice handlers
    const handleCreateNotice = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingNotice(true);
        try {
            const url = editingNotice
                ? `http://localhost:5000/api/notices/${editingNotice}`
                : 'http://localhost:5000/api/notices';
            const method = editingNotice ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...noticeForm,
                    posted_by: user?._id || user?.id,
                    expiry_date: noticeForm.expiry_date || null
                })
            });

            if (res.ok) {
                toast.success(editingNotice ? 'Notice updated successfully' : 'Notice created successfully');
                setShowNoticeForm(false);
                setEditingNotice(null);
                setNoticeForm({ title: '', content: '', notice_type: 'general', is_official: false, expiry_date: '' });
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to save notice');
            }
        } catch (error) {
            toast.error('Failed to save notice');
        } finally {
            setCreatingNotice(false);
        }
    };

    const handleEditNotice = (notice: Notice) => {
        setEditingNotice(notice._id);
        setNoticeForm({
            title: notice.title,
            content: notice.content,
            notice_type: notice.notice_type,
            is_official: notice.is_official,
            expiry_date: notice.expiry_date ? new Date(notice.expiry_date).toISOString().slice(0, 16) : ''
        });
        setShowNoticeForm(true);
    };

    const handleDeleteNotice = async (noticeId: string) => {
        if (!confirm('Are you sure you want to delete this notice?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/notices/${noticeId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                toast.success('Notice deleted successfully');
                fetchDashboardData();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to delete notice');
            }
        } catch (error) {
            toast.error('Failed to delete notice');
        }
    };

    // Don't render if not hydrated or not authenticated
    if (!isHydrated || !user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-slate-50">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
                                <p className="text-sm text-slate-600">Hostel Management</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm font-medium text-slate-900">{user.full_name}</p>
                                <p className="text-xs text-slate-500 capitalize">{user.role_id?.role_name}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                Logout
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-4 mt-4 border-b border-slate-200">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'dashboard'
                                ? 'border-purple-600 text-purple-600'
                                : 'border-transparent text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab('students')}
                            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'students'
                                ? 'border-purple-600 text-purple-600'
                                : 'border-transparent text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            Students
                        </button>
                        <button
                            onClick={() => setActiveTab('hostels')}
                            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'hostels'
                                ? 'border-purple-600 text-purple-600'
                                : 'border-transparent text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            Hostels
                        </button>
                        <button
                            onClick={() => setActiveTab('foodStalls')}
                            className={`px-6 py-3 font-medium text-sm rounded-lg transition-colors ${activeTab === 'foodStalls' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            <UtensilsCrossed className="inline-block w-4 h-4 mr-2" />
                            Food Stalls
                        </button>
                        <button
                            onClick={() => setActiveTab('hostelIssues')}
                            className={`px-6 py-3 font-medium text-sm rounded-lg transition-colors ${activeTab === 'hostelIssues' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            <AlertCircle className="inline-block w-4 h-4 mr-2" />
                            Hostel Issues
                        </button>
                        <button
                            onClick={() => setActiveTab('notices')}
                            className={`px-6 py-3 font-medium text-sm rounded-lg transition-colors ${activeTab === 'notices' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            <Bell className="inline-block w-4 h-4 mr-2" />
                            Notices
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === 'dashboard' && (
                    <>
                        {/* Welcome Section */}
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold text-slate-900 mb-2">
                                Welcome back, {user.full_name?.split(' ')[0]}! 👋
                            </h2>
                            <p className="text-slate-600">Manage your hostel and verify student accounts</p>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                        <Users className="w-6 h-6 text-blue-600" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-1">
                                    {loading ? '...' : stats?.totalStudents || 0}
                                </h3>
                                <p className="text-slate-600 text-sm">Total Students</p>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                                        <Clock className="w-6 h-6 text-yellow-600" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-1">
                                    {loading ? '...' : stats?.pendingVerifications || 0}
                                </h3>
                                <p className="text-slate-600 text-sm">Pending Verification</p>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 mb-1">
                                    {loading ? '...' : stats?.verifiedStudents || 0}
                                </h3>
                                <p className="text-slate-600 text-sm">Verified Students</p>
                            </div>
                        </div>

                        {/* Recent Pending Verifications */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <h3 className="text-lg font-semibold text-slate-900 mb-4">Pending Verifications</h3>
                            {loading ? (
                                <p className="text-slate-500">Loading...</p>
                            ) : students.length === 0 ? (
                                <p className="text-slate-500">No pending verifications</p>
                            ) : (
                                <div className="space-y-3">
                                    {students.slice(0, 5).map((student) => (
                                        <div key={student._id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                                            <div>
                                                <p className="font-medium text-slate-900">{student.full_name}</p>
                                                <p className="text-sm text-slate-600">{student.college_email}</p>
                                                <p className="text-xs text-slate-500">
                                                    {student.hostel_id ? `${student.hostel_id.name} - Block ${student.hostel_id.block}` : 'No hostel assigned'}
                                                    {student.room_number && ` | Room ${student.room_number}`}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleVerifyStudent(student._id)}
                                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                            >
                                                Verify
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {activeTab === 'students' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">All Pending Students</h3>
                        {loading ? (
                            <p className="text-slate-500">Loading...</p>
                        ) : students.length === 0 ? (
                            <p className="text-slate-500">No pending verifications</p>
                        ) : (
                            <div className="space-y-3">
                                {students.map((student) => (
                                    <div key={student._id} className="border border-slate-200 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex-1">
                                                <p className="font-medium text-slate-900">{student.full_name}</p>
                                                <p className="text-sm text-slate-600">{student.college_email}</p>
                                                <p className="text-xs text-slate-500">
                                                    {student.hostel_id ? `${student.hostel_id.name} - Block ${student.hostel_id.block}` : 'No hostel assigned'}
                                                    {student.room_number && ` | Room ${student.room_number}`}
                                                    {student.batch && ` | Batch ${student.batch}`}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        if (allocatingStudent === student._id) {
                                                            setAllocatingStudent(null);
                                                            setAllocationForm({ hostel_id: '', room_number: '' });
                                                        } else {
                                                            setAllocatingStudent(student._id);
                                                            setAllocationForm({
                                                                hostel_id: student.hostel_id?._id || '',
                                                                room_number: student.room_number || ''
                                                            });
                                                        }
                                                    }}
                                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                                                >
                                                    {allocatingStudent === student._id ? 'Cancel' : 'Allocate Hostel'}
                                                </button>
                                                <button
                                                    onClick={() => handleVerifyStudent(student._id)}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                                >
                                                    Verify
                                                </button>
                                            </div>
                                        </div>

                                        {/* Hostel Allocation Form */}
                                        {allocatingStudent === student._id && (
                                            <div className="mt-3 pt-3 border-t border-slate-200">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                    <div>
                                                        <label className="block text-xs font-medium text-slate-700 mb-1">Select Hostel</label>
                                                        <select
                                                            value={allocationForm.hostel_id}
                                                            onChange={(e) => setAllocationForm({ ...allocationForm, hostel_id: e.target.value })}
                                                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                        >
                                                            <option value="">No Hostel</option>
                                                            {hostels.map((hostel) => (
                                                                <option key={hostel._id} value={hostel._id}>
                                                                    {hostel.name} - Block {hostel.block} ({hostel.gender_type})
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-slate-700 mb-1">Room Number</label>
                                                        <input
                                                            type="text"
                                                            value={allocationForm.room_number}
                                                            onChange={(e) => setAllocationForm({ ...allocationForm, room_number: e.target.value })}
                                                            placeholder="e.g., 101"
                                                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                        />
                                                    </div>
                                                    <div className="flex items-end">
                                                        <button
                                                            onClick={() => handleAllocateHostel(student._id)}
                                                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                                                        >
                                                            Save Allocation
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'hostels' && (
                    <div className="space-y-6">
                        {/* Add Hostel Button */}
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-900">Manage Hostels</h3>
                            <button
                                onClick={() => setShowHostelForm(!showHostelForm)}
                                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                            >
                                <Plus className="w-4 h-4" />
                                Add Hostel
                            </button>
                        </div>

                        {/* Hostel Form */}
                        {showHostelForm && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <h4 className="text-md font-semibold text-slate-900 mb-4">Create New Hostel</h4>
                                <form onSubmit={handleCreateHostel} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Hostel Name</label>
                                            <input
                                                type="text"
                                                value={hostelForm.name}
                                                onChange={(e) => setHostelForm({ ...hostelForm, name: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Block</label>
                                            <input
                                                type="text"
                                                value={hostelForm.block}
                                                onChange={(e) => setHostelForm({ ...hostelForm, block: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Gender Type</label>
                                            <select
                                                value={hostelForm.gender_type}
                                                onChange={(e) => setHostelForm({ ...hostelForm, gender_type: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="co-ed">Co-ed</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Total Rooms</label>
                                            <input
                                                type="number"
                                                value={hostelForm.total_rooms}
                                                onChange={(e) => setHostelForm({ ...hostelForm, total_rooms: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                                min="1"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={creatingHostel}
                                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium cursor-pointer disabled:bg-purple-400 disabled:cursor-not-allowed"
                                        >
                                            {creatingHostel ? 'Creating...' : 'Create Hostel'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowHostelForm(false)}
                                            disabled={creatingHostel}
                                            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Hostels List */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <h4 className="text-md font-semibold text-slate-900 mb-4">All Hostels</h4>
                            {loading ? (
                                <p className="text-slate-500">Loading...</p>
                            ) : hostels.length === 0 ? (
                                <p className="text-slate-500">No hostels found. Create one to get started!</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {hostels.map((hostel) => (
                                        <div key={hostel._id} className="border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                    <Building2 className="w-5 h-5 text-purple-600" />
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteHostel(hostel._id)}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <h5 className="font-semibold text-slate-900 mb-1">{hostel.name}</h5>
                                            <p className="text-sm text-slate-600 mb-2">Block {hostel.block}</p>
                                            <div className="flex gap-2 text-xs">
                                                <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded capitalize">
                                                    {hostel.gender_type}
                                                </span>
                                                <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded">
                                                    {hostel.total_rooms} rooms
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'foodStalls' && (
                    <div className="space-y-6">
                        {/* Add Food Stall Button */}
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-900">Manage Food Stalls</h3>
                            <button
                                onClick={() => {
                                    setShowFoodStallForm(!showFoodStallForm);
                                    setEditingFoodStall(null);
                                    setFoodStallForm({ name: '', location: '', is_active: true });
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                            >
                                <Plus className="w-4 h-4" />
                                Add Food Stall
                            </button>
                        </div>

                        {/* Food Stall Form */}
                        {showFoodStallForm && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <h4 className="text-md font-semibold text-slate-900 mb-4">
                                    {editingFoodStall ? 'Edit Food Stall' : 'Create New Food Stall'}
                                </h4>
                                <form onSubmit={handleCreateFoodStall} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Stall Name</label>
                                            <input
                                                type="text"
                                                value={foodStallForm.name}
                                                onChange={(e) => setFoodStallForm({ ...foodStallForm, name: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Location</label>
                                            <input
                                                type="text"
                                                value={foodStallForm.location}
                                                onChange={(e) => setFoodStallForm({ ...foodStallForm, location: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                                <input
                                                    type="checkbox"
                                                    checked={foodStallForm.is_active}
                                                    onChange={(e) => setFoodStallForm({ ...foodStallForm, is_active: e.target.checked })}
                                                    className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                                                />
                                                Active
                                            </label>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={creatingFoodStall}
                                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium cursor-pointer disabled:bg-purple-400 disabled:cursor-not-allowed"
                                        >
                                            {creatingFoodStall ? 'Saving...' : (editingFoodStall ? 'Update Food Stall' : 'Create Food Stall')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowFoodStallForm(false);
                                                setEditingFoodStall(null);
                                                setFoodStallForm({ name: '', location: '', is_active: true });
                                            }}
                                            disabled={creatingFoodStall}
                                            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Food Stalls List */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <h4 className="text-md font-semibold text-slate-900 mb-4">All Food Stalls</h4>
                            {loading ? (
                                <p className="text-slate-500">Loading...</p>
                            ) : foodStalls.length === 0 ? (
                                <p className="text-slate-500">No food stalls found. Create one to get started!</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {foodStalls.map((stall) => (
                                        <div key={stall._id} className="border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                    <UtensilsCrossed className="w-5 h-5 text-purple-600" />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEditFoodStall(stall)}
                                                        className="text-blue-600 hover:text-blue-700"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteFoodStall(stall._id)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <h5 className="font-semibold text-slate-900 mb-1">{stall.name}</h5>
                                            <p className="text-sm text-slate-600 mb-2">{stall.location}</p>
                                            <div className="flex gap-2 text-xs">
                                                <span className={`px-2 py-1 rounded ${stall.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {stall.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* HOSTEL ISSUES TAB */}
                {activeTab === 'hostelIssues' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-slate-900 mb-4">Hostel Issues Management</h3>
                            <p className="text-sm text-slate-600 mb-6">Review and resolve roommate/hostel issues reported by students</p>

                            {hostelIssues.length === 0 ? (
                                <div className="text-center py-12">
                                    <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                    <p className="text-slate-600">No issues reported</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {hostelIssues.map((issue) => (
                                        <div key={issue._id} className="border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="text-xs font-medium px-2 py-1 rounded bg-orange-100 text-orange-800">
                                                            {issue.issue_category}
                                                        </span>
                                                        <span className={`text-xs font-medium px-2 py-1 rounded ${issue.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                                            issue.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                                                issue.status === 'escalated' ? 'bg-red-100 text-red-800' :
                                                                    'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {issue.status.replace('_', ' ')}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-slate-700 mb-2">{issue.description}</p>
                                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                                        <span>Raised by: {issue.raised_by?.email || 'Unknown'}</span>
                                                        {issue.raised_by?.room_number && <span>Room {issue.raised_by.room_number}</span>}
                                                        <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {issue.resolution_note && (
                                                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded">
                                                    <p className="text-xs font-medium text-green-900 mb-1">Resolution:</p>
                                                    <p className="text-sm text-green-800">{issue.resolution_note}</p>
                                                </div>
                                            )}

                                            {issue.status !== 'resolved' && issue.status !== 'closed' && (
                                                <div className="mt-4 flex gap-2 flex-wrap">
                                                    {issue.status === 'open' && (
                                                        <button
                                                            onClick={async () => {
                                                                setUpdatingIssue(issue._id);
                                                                try {
                                                                    const res = await fetch(`http://localhost:5000/api/warden/roommate-issues/${issue._id}/status`, {
                                                                        method: 'PUT',
                                                                        headers: {
                                                                            'Content-Type': 'application/json',
                                                                            'Authorization': `Bearer ${token}`
                                                                        },
                                                                        body: JSON.stringify({ status: 'in_progress' })
                                                                    });
                                                                    if (res.ok) {
                                                                        toast.success('Issue marked as in progress');
                                                                        fetchDashboardData();
                                                                    } else toast.error('Failed to update status');
                                                                } catch (error) {
                                                                    toast.error('Failed to update status');
                                                                } finally {
                                                                    setUpdatingIssue(null);
                                                                }
                                                            }}
                                                            disabled={updatingIssue === issue._id}
                                                            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                                                        >
                                                            {updatingIssue === issue._id ? 'Updating...' : 'Mark In Progress'}
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => {
                                                            setShowResolveForm(issue._id);
                                                            setResolutionNote('');
                                                        }}
                                                        className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                                                    >
                                                        Resolve Issue
                                                    </button>

                                                    <button
                                                        onClick={async () => {
                                                            if (window.confirm('Mark this issue as closed?')) {
                                                                setUpdatingIssue(issue._id);
                                                                try {
                                                                    const res = await fetch(`http://localhost:5000/api/warden/roommate-issues/${issue._id}/status`, {
                                                                        method: 'PUT',
                                                                        headers: {
                                                                            'Content-Type': 'application/json',
                                                                            'Authorization': `Bearer ${token}`
                                                                        },
                                                                        body: JSON.stringify({ status: 'closed' })
                                                                    });
                                                                    if (res.ok) {
                                                                        toast.success('Issue closed');
                                                                        fetchDashboardData();
                                                                    } else toast.error('Failed to close issue');
                                                                } catch (error) {
                                                                    toast.error('Failed to close issue');
                                                                } finally {
                                                                    setUpdatingIssue(null);
                                                                }
                                                            }
                                                        }}
                                                        disabled={updatingIssue === issue._id}
                                                        className="px-3 py-1 text-sm bg-slate-600 text-white rounded hover:bg-slate-700 disabled:opacity-50"
                                                    >
                                                        {updatingIssue === issue._id ? 'Closing...' : 'Close Issue'}
                                                    </button>
                                                </div>
                                            )}

                                            {showResolveForm === issue._id && (
                                                <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded">
                                                    <h4 className="text-sm font-medium text-slate-900 mb-2">Resolve Issue</h4>
                                                    <textarea
                                                        value={resolutionNote}
                                                        onChange={(e) => setResolutionNote(e.target.value)}
                                                        placeholder="Enter resolution note..."
                                                        rows={3}
                                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                                                    />
                                                    <div className="flex gap-2 mt-2">
                                                        <button
                                                            onClick={async () => {
                                                                if (!resolutionNote.trim()) {
                                                                    toast.error('Please enter a resolution note');
                                                                    return;
                                                                }
                                                                setUpdatingIssue(issue._id);
                                                                try {
                                                                    const res = await fetch(`http://localhost:5000/api/warden/roommate-issues/${issue._id}/resolve`, {
                                                                        method: 'PUT',
                                                                        headers: {
                                                                            'Content-Type': 'application/json',
                                                                            'Authorization': `Bearer ${token}`
                                                                        },
                                                                        body: JSON.stringify({ resolution_note: resolutionNote })
                                                                    });
                                                                    if (res.ok) {
                                                                        toast.success('Issue resolved successfully');
                                                                        setShowResolveForm(null);
                                                                        setResolutionNote('');
                                                                        fetchDashboardData();
                                                                    } else toast.error('Failed to resolve issue');
                                                                } catch (error) {
                                                                    toast.error('Failed to resolve issue');
                                                                } finally {
                                                                    setUpdatingIssue(null);
                                                                }
                                                            }}
                                                            disabled={updatingIssue === issue._id}
                                                            className="px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                                                        >
                                                            {updatingIssue === issue._id ? 'Resolving...' : 'Submit Resolution'}
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setShowResolveForm(null);
                                                                setResolutionNote('');
                                                            }}
                                                            className="px-4 py-2 text-sm bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'notices' && (
                    <div className="space-y-6">
                        {/* Add Notice Button */}
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-slate-900">Manage Notices</h3>
                            <button
                                onClick={() => {
                                    setShowNoticeForm(!showNoticeForm);
                                    setEditingNotice(null);
                                    setNoticeForm({ title: '', content: '', notice_type: 'general', is_official: false, expiry_date: '' });
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                            >
                                <Plus className="w-4 h-4" />
                                Post Notice
                            </button>
                        </div>

                        {/* Notice Form */}
                        {showNoticeForm && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <h4 className="text-md font-semibold text-slate-900 mb-4">
                                    {editingNotice ? 'Edit Notice' : 'Post New Notice'}
                                </h4>
                                <form onSubmit={handleCreateNotice} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
                                            <input
                                                type="text"
                                                value={noticeForm.title}
                                                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Notice Type *</label>
                                            <select
                                                value={noticeForm.notice_type}
                                                onChange={(e) => setNoticeForm({ ...noticeForm, notice_type: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                required
                                            >
                                                <option value="general">General</option>
                                                <option value="announcement">Announcement</option>
                                                <option value="event">Event</option>
                                                <option value="maintenance">Maintenance</option>
                                                <option value="alert">Alert</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Content *</label>
                                        <textarea
                                            value={noticeForm.content}
                                            onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                                            rows={6}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">Expiry Date (Optional)</label>
                                            <input
                                                type="datetime-local"
                                                value={noticeForm.expiry_date}
                                                onChange={(e) => setNoticeForm({ ...noticeForm, expiry_date: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div className="flex items-end">
                                            <label className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={noticeForm.is_official}
                                                    onChange={(e) => setNoticeForm({ ...noticeForm, is_official: e.target.checked })}
                                                    className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                                                />
                                                <span className="text-sm font-medium text-slate-700">Mark as Official</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={creatingNotice}
                                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium cursor-pointer disabled:bg-purple-400 disabled:cursor-not-allowed"
                                        >
                                            {creatingNotice ? (editingNotice ? 'Updating...' : 'Posting...') : (editingNotice ? 'Update Notice' : 'Post Notice')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowNoticeForm(false);
                                                setEditingNotice(null);
                                                setNoticeForm({ title: '', content: '', notice_type: 'general', is_official: false, expiry_date: '' });
                                            }}
                                            disabled={creatingNotice}
                                            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Notices List */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <h4 className="text-md font-semibold text-slate-900 mb-4">All Notices</h4>
                            {loading ? (
                                <p className="text-slate-500">Loading...</p>
                            ) : notices.length === 0 ? (
                                <p className="text-slate-500">No notices found. Create one to get started!</p>
                            ) : (
                                <div className="space-y-4">
                                    {notices.map((notice) => (
                                        <div key={notice._id} className="border border-slate-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h5 className="font-semibold text-slate-900">{notice.title}</h5>
                                                        {notice.is_official && (
                                                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium">Official</span>
                                                        )}
                                                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs capitalize">{notice.notice_type}</span>
                                                    </div>
                                                    <p className="text-sm text-slate-600 mb-2">{notice.content}</p>
                                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                                        <span>By: {notice.posted_by?.full_name || 'Unknown'}</span>
                                                        <span>•</span>
                                                        <span>{new Date(notice.created_at).toLocaleDateString()}</span>
                                                        {notice.expiry_date && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="text-orange-600">Expires: {new Date(notice.expiry_date).toLocaleDateString()}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEditNotice(notice)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteNotice(notice._id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
