'use client';

import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { useRouter } from 'next/navigation';

interface AnalyticsData {
  overview: {
    totalCars: number;
    totalUsers: number;
    totalBookings: number;
    activeBookings: number;
    pendingBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    availableCars: number;
    totalRevenue: number;
    utilizationRate: number;
  };
  trends: {
    bookings: Array<{ date: string; bookings: number }>;
    revenue: Array<{ date: string; revenue: number }>;
  };
  popularCars: Array<{
    id: string;
    name: string;
    brand: string;
    model: string;
    bookingCount: number;
    pricePerDay: number;
  }>;
  categoryStats: Array<{
    category: string;
    count: number;
    avgPrice: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: string;
    status: string;
    user: string;
    car: string;
    amount: number;
    createdAt: string;
  }>;
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  const formatDateLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
  };

  const formatMAD = (value: number) => `MAD ${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/analytics', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else if (response.status === 401) {
        router.push('/login?redirect=%2Fadmin');
      } else if (response.status === 403) {
        router.push('/dashboard');
      } else {
        setError('Failed to load analytics data');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'MAD',
        minimumFractionDigits: 2,
      }).format(amount || 0);
    } catch {
      return `MAD ${(amount || 0).toFixed(2)}`;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-yellow-600 bg-yellow-100';
      case 'CONFIRMED': return 'text-blue-600 bg-blue-100';
      case 'COMPLETED': return 'text-green-600 bg-green-100';
      case 'CANCELLED': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 flex items-center space-x-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          <span className="text-white font-bold">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="backdrop-blur-lg bg-red-500/20 rounded-2xl border border-red-400/30 p-8 max-w-md">
          <div className="text-red-100 font-bold text-center">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Header with Glassmorphism */}
        <div className="mb-6 sm:mb-8 backdrop-blur-lg bg-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-white/20 shadow-2xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent animate-pulse">
                🚗 Admin Command Center
              </h1>
              <p className="text-white/80 mt-2 sm:mt-3 text-sm sm:text-base lg:text-lg font-medium">
                ✨ Real-time business intelligence & fleet management dashboard
              </p>
            </div>
            <div className="hidden sm:block">
              <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl animate-bounce">
                <span className="text-xl sm:text-2xl lg:text-3xl">⚡</span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics - Glassmorphism Cards with Animations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <div className="group backdrop-blur-lg bg-white/10 rounded-xl sm:rounded-2xl border border-white/20 p-4 sm:p-6 hover:bg-white/20 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg sm:rounded-xl shadow-lg group-hover:animate-spin">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white/70 uppercase tracking-wider truncate">📅 Total Bookings</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-black text-white group-hover:text-blue-200 transition-colors">{analytics?.overview.totalBookings}</p>
                <div className="w-full bg-white/20 rounded-full h-1 mt-1 sm:mt-2">
                  <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-1 rounded-full animate-pulse" style={{width: '85%'}}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="group backdrop-blur-lg bg-white/10 rounded-xl sm:rounded-2xl border border-white/20 p-4 sm:p-6 hover:bg-white/20 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/25">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-green-400 to-green-600 rounded-lg sm:rounded-xl shadow-lg group-hover:animate-pulse">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white/70 uppercase tracking-wider truncate">💰 Total Revenue</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-black text-white group-hover:text-green-200 transition-colors">{formatCurrency(analytics?.overview.totalRevenue || 0)}</p>
                <div className="w-full bg-white/20 rounded-full h-1 mt-1 sm:mt-2">
                  <div className="bg-gradient-to-r from-green-400 to-green-600 h-1 rounded-full animate-pulse" style={{width: '92%'}}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="group backdrop-blur-lg bg-white/10 rounded-xl sm:rounded-2xl border border-white/20 p-4 sm:p-6 hover:bg-white/20 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg sm:rounded-xl shadow-lg group-hover:animate-bounce">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white/70 uppercase tracking-wider truncate">👥 Total Users</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-black text-white group-hover:text-purple-200 transition-colors">{analytics?.overview.totalUsers}</p>
                <div className="w-full bg-white/20 rounded-full h-1 mt-1 sm:mt-2">
                  <div className="bg-gradient-to-r from-purple-400 to-purple-600 h-1 rounded-full animate-pulse" style={{width: '78%'}}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="group backdrop-blur-lg bg-white/10 rounded-xl sm:rounded-2xl border border-white/20 p-4 sm:p-6 hover:bg-white/20 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/25">
            <div className="flex items-center">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg sm:rounded-xl shadow-lg group-hover:animate-wiggle">
                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white/70 uppercase tracking-wider truncate">🚗 Fleet Size</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-black text-white group-hover:text-yellow-200 transition-colors">{analytics?.overview.totalCars}</p>
                <div className="w-full bg-white/20 rounded-full h-1 mt-1 sm:mt-2">
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-500 h-1 rounded-full animate-pulse" style={{width: '95%'}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Metrics - Dynamic Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <div className="backdrop-blur-lg bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6 hover:shadow-2xl hover:shadow-indigo-500/25 transition-all duration-500">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-bold text-white">🎯 Utilization Rate</h3>
              <span className="text-lg sm:text-xl lg:text-2xl font-black text-indigo-200">{Number(analytics?.overview.utilizationRate ?? 0).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 sm:h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-400 via-purple-500 to-pink-500 h-2 sm:h-3 rounded-full transition-all duration-1000 ease-out animate-pulse"
                style={{width: `${Math.min(100, Math.max(0, analytics?.overview.utilizationRate ?? 0))}%`}}
              ></div>
            </div>
            <p className="text-xs sm:text-sm text-white/70 mt-1 sm:mt-2">Fleet efficiency indicator</p>
          </div>

          <div className="backdrop-blur-lg bg-gradient-to-br from-emerald-500/20 to-teal-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6 hover:shadow-2xl hover:shadow-emerald-500/25 transition-all duration-500">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-bold text-white">📈 Growth Rate</h3>
              <span className="text-lg sm:text-xl lg:text-2xl font-black text-emerald-200">
                {(() => {
                  const series = analytics?.trends.bookings || [];
                  const len = series.length;
                  if (len < 2) return '+0%';
                  const prev = series[len - 2]?.bookings || 0;
                  const curr = series[len - 1]?.bookings || 0;
                  const pct = prev > 0 ? ((curr - prev) / prev) * 100 : (curr > 0 ? 100 : 0);
                  return `${pct >= 0 ? '+' : ''}${Math.round(pct)}%`;
                })()}
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 sm:h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 h-2 sm:h-3 rounded-full transition-all duration-1000 ease-out animate-pulse"
                style={{
                  width: `${(() => {
                    const series = analytics?.trends.bookings || [];
                    const len = series.length;
                    if (len < 2) return 0;
                    const prev = series[len - 2]?.bookings || 0;
                    const curr = series[len - 1]?.bookings || 0;
                    const pct = prev > 0 ? ((curr - prev) / prev) * 100 : (curr > 0 ? 100 : 0);
                    return Math.min(100, Math.max(0, Math.round(pct)));
                  })()}%`
                }}
              ></div>
            </div>
            <p className="text-xs sm:text-sm text-white/70 mt-1 sm:mt-2">Monthly booking growth</p>
          </div>

          <div className="backdrop-blur-lg bg-gradient-to-br from-rose-500/20 to-pink-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6 hover:shadow-2xl hover:shadow-rose-500/25 transition-all duration-500">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-bold text-white">⭐ Satisfaction</h3>
              <span className="text-lg sm:text-xl lg:text-2xl font-black text-rose-200">4.8/5</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 sm:h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-rose-400 via-pink-500 to-red-500 h-2 sm:h-3 rounded-full transition-all duration-1000 ease-out animate-pulse"
                style={{width: '96%'}}
              ></div>
            </div>
            <p className="text-xs sm:text-sm text-white/70 mt-1 sm:mt-2">Customer rating average</p>
          </div>
        </div>

        {/* Quick Actions - Floating Action Buttons */}
        <div className="backdrop-blur-lg bg-gradient-to-r from-cyan-500/20 to-blue-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 hover:shadow-2xl hover:shadow-cyan-500/25 transition-all duration-500">
          <h2 className="text-xl sm:text-2xl font-black text-white mb-4 sm:mb-6 flex items-center">
            ⚡ Quick Actions
            <div className="ml-2 sm:ml-3 w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button
              onClick={() => router.push('/admin/cars')}
              className="group bg-gradient-to-br from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-110 hover:-translate-y-2 transform"
            >
              <div className="text-center">
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2 group-hover:animate-bounce">🚗</div>
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider">Manage Cars</span>
              </div>
            </button>

            <button
              onClick={() => router.push('/admin/bookings')}
              className="group bg-gradient-to-br from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-green-500/50 transition-all duration-300 hover:scale-110 hover:-translate-y-2 transform"
            >
              <div className="text-center">
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2 group-hover:animate-bounce">📅</div>
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider">Manage Bookings</span>
              </div>
            </button>

            <button
              onClick={() => router.push('/admin/users')}
              className="group bg-gradient-to-br from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 text-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-110 hover:-translate-y-2 transform"
            >
              <div className="text-center">
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2 group-hover:animate-bounce">👥</div>
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider">Manage Users</span>
              </div>
            </button>

            <button
              onClick={() => router.push('/admin/pricing')}
              className="group bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 hover:scale-110 hover:-translate-y-2 transform"
            >
              <div className="text-center">
                <div className="text-2xl sm:text-3xl mb-1 sm:mb-2 group-hover:animate-bounce">📊</div>
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider">Pricing Rules</span>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Activity & Popular Cars - Side by Side Modern Cards */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Recent Activity */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-violet-500/20 to-indigo-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6 hover:shadow-2xl hover:shadow-violet-500/25 transition-all duration-500">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-white flex items-center">
                📋 Recent Activity
                <div className="ml-2 sm:ml-3 px-2 sm:px-3 py-1 bg-violet-500/30 rounded-full text-xs font-bold text-violet-200">
                  {(analytics?.recentActivity ?? []).length} items
                </div>
              </h2>
              <button 
                onClick={() => router.push('/admin/bookings')}
                className="text-violet-200 hover:text-white transition-colors p-1"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>
            <div className="space-y-3 sm:space-y-4 max-h-80 sm:max-h-96 overflow-y-auto custom-scrollbar">
              {(analytics?.recentActivity ?? [])
                .slice(0, 5)
                .map((activity) => (
                <div key={activity.id} className="group bg-white/10 backdrop-blur-sm rounded-lg sm:rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/20 hover:scale-105 transition-all duration-300 hover:shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-violet-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm flex-shrink-0">
                        {activity.user?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white group-hover:text-violet-200 transition-colors text-sm sm:text-base truncate">
                          {activity.user ?? 'Unknown User'}
                        </p>
                        <p className="text-xs sm:text-sm text-white/70 truncate">
                          {activity.car ?? 'Unknown Car'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-violet-200 text-sm sm:text-base">
                        {formatCurrency(activity?.amount ?? 0)}
                      </p>
                      <p className="text-xs text-white/70">
                        {activity.createdAt ? formatDate(activity.createdAt) : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Cars */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-emerald-500/20 to-teal-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6 hover:shadow-2xl hover:shadow-emerald-500/25 transition-all duration-500">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-white flex items-center">
                🏆 Popular Cars
                <div className="ml-2 sm:ml-3 px-2 sm:px-3 py-1 bg-emerald-500/30 rounded-full text-xs font-bold text-emerald-200">
                  Top {(analytics?.popularCars ?? []).length}
                </div>
              </h2>
              <button className="text-emerald-200 hover:text-white transition-colors p-1">
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </button>
            </div>
            <div className="space-y-3 sm:space-y-4 max-h-80 sm:max-h-96 overflow-y-auto custom-scrollbar">
              {(analytics?.popularCars ?? [])
                .slice(0, 5)
                .map((item, index) => (
                <div key={index} className="group bg-white/10 backdrop-blur-sm rounded-lg sm:rounded-xl p-3 sm:p-4 border border-white/20 hover:bg-white/20 hover:scale-105 transition-all duration-300 hover:shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-lg flex-shrink-0">
                        #{index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white group-hover:text-emerald-200 transition-colors text-sm sm:text-base truncate">
                          {item.brand ?? 'Unknown'} {item.model ?? ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-emerald-200 text-sm sm:text-base">
                        {item?.bookingCount ?? 0} bookings
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trends - Enhanced Visualizations */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 mt-6 sm:mt-8">
          {/* Booking Trends */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-blue-500/20 to-indigo-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-bold text-white">📅 Bookings (Last 7 days)</h3>
              <span className="text-xs sm:text-sm text-white/70">Daily counts</span>
            </div>
            <div className="h-48 sm:h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...(analytics?.trends.bookings || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())}>
                  <defs>
                    <linearGradient id="barBooking" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.15)" />
                  <XAxis dataKey="date" tickFormatter={formatDateLabel} tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 10 }} axisLine={{ stroke: 'rgba(255,255,255,0.25)' }} tickLine={{ stroke: 'rgba(255,255,255,0.25)' }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 10 }} axisLine={{ stroke: 'rgba(255,255,255,0.25)' }} tickLine={{ stroke: 'rgba(255,255,255,0.25)' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(17,24,39,0.9)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 10, fontSize: 12 }}
                    labelFormatter={(label) => formatDateLabel(label)}
                    formatter={(value) => [value as number, 'Bookings']}
                  />
                  <Bar dataKey="bookings" fill="url(#barBooking)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue Trends */}
          <div className="backdrop-blur-lg bg-gradient-to-br from-emerald-500/20 to-teal-600/20 rounded-xl sm:rounded-2xl border border-white/30 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-bold text-white">💰 Revenue (Last 30 days)</h3>
              <span className="text-xs sm:text-sm text-white/70">Daily totals</span>
            </div>
            <div className="h-48 sm:h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[...(analytics?.trends.revenue || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())}>
                  <defs>
                    <linearGradient id="areaRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.2} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.15)" />
                  <XAxis dataKey="date" tickFormatter={formatDateLabel} tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 10 }} axisLine={{ stroke: 'rgba(255,255,255,0.25)' }} tickLine={{ stroke: 'rgba(255,255,255,0.25)' }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 10 }} axisLine={{ stroke: 'rgba(255,255,255,0.25)' }} tickLine={{ stroke: 'rgba(255,255,255,0.25)' }} tickFormatter={(v) => Number(v).toLocaleString()} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(17,24,39,0.9)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 10, fontSize: 12 }}
                    labelFormatter={(label) => formatDateLabel(label)}
                    formatter={(value) => [formatMAD(value as number), 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#34d399" fill="url(#areaRevenue)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
   
  );
}