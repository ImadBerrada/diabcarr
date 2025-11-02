'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  _count: {
    bookings: number;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  const itemsPerPage = 10;

  useEffect(() => {
    fetchUsers();
  }, [currentPage]);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, roleFilter]);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`/api/admin/users?page=${currentPage}&limit=${itemsPerPage}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
        setTotalPages(Math.ceil(data.total / itemsPerPage));
      } else if (response.status === 401) {
        router.push('/login?redirect=%2Fadmin%2Fusers');
      } else if (response.status === 403) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        (user.name ?? '').toLowerCase().includes(q) ||
        (user.email ?? '').toLowerCase().includes(q) ||
        (user.phone ?? '').toLowerCase().includes(q)
      );
    }

    if (roleFilter !== 'ALL') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  };

  const handleRoleUpdate = async (userId: string, newRole: 'USER' | 'ADMIN') => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      return;
    }

    setUpdating(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        fetchUsers();
        setShowModal(false);
        setSelectedUser(null);
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update user role');
      }
    } catch (error) {
      alert('Failed to update user role');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchUsers();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete user');
      }
    } catch (error) {
      alert('Failed to delete user');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800';
      case 'USER':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>
        
        <Navbar />
        <div className="flex items-center justify-center h-64 relative z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-white/20 border-t-white mx-auto mb-4"></div>
            <div className="text-white text-xl font-bold animate-pulse">Loading Users...</div>
            <div className="text-white/70 text-sm mt-2">Fetching user data</div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>
      
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 hover:bg-white/20 transition-all duration-300">
            <h1 className="text-5xl font-black text-white bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent flex items-center justify-center">
              👥 User Management
              <div className="ml-3 w-3 h-3 bg-purple-400 rounded-full animate-ping"></div>
            </h1>
            <p className="text-white/80 mt-4 text-lg">Manage user accounts, roles, and permissions with style!</p>
            <div className="mt-4 flex justify-center space-x-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce animation-delay-200"></div>
              <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce animation-delay-400"></div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="group backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/50">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {users.length}
                </div>
                <div className="text-white/80 font-bold mt-2 flex items-center">
                  <span className="text-xl mr-2">👥</span>
                  Total Users
                </div>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center group-hover:animate-wiggle">
                <span className="text-2xl">👤</span>
              </div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse" style={{width: '100%'}}></div>
            </div>
          </div>
          
          <div className="group backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-black text-white bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {users.filter(u => u.role === 'ADMIN').length}
                </div>
                <div className="text-white/80 font-bold mt-2 flex items-center">
                  <span className="text-xl mr-2">👑</span>
                  Administrators
                </div>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center group-hover:animate-wiggle">
                <span className="text-2xl">⚡</span>
              </div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full animate-pulse" 
                   style={{width: `${users.length > 0 ? (users.filter(u => u.role === 'ADMIN').length / users.length) * 100 : 0}%`}}></div>
            </div>
          </div>
          
          <div className="group backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/50">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-black text-white bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                  {users.filter(u => u.role === 'USER').length}
                </div>
                <div className="text-white/80 font-bold mt-2 flex items-center">
                  <span className="text-xl mr-2">🌟</span>
                  Regular Users
                </div>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center group-hover:animate-wiggle">
                <span className="text-2xl">🎯</span>
              </div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-400 to-blue-400 rounded-full animate-pulse" 
                   style={{width: `${users.length > 0 ? (users.filter(u => u.role === 'USER').length / users.length) * 100 : 0}%`}}></div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 mb-8 hover:bg-white/20 transition-all duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="search" className="block text-sm font-bold text-white/90 mb-2 flex items-center">
                <span className="text-lg mr-2">🔍</span>
                Search
              </label>
              <div className="relative group">
                <input
                  type="text"
                  id="search"
                  placeholder="Search by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent backdrop-blur-sm transition-all duration-300 hover:bg-white/20 group-hover:shadow-lg"
                />
              </div>
            </div>
            <div>
              <label htmlFor="role-filter" className="block text-sm font-bold text-white/90 mb-2 flex items-center">
                <span className="text-lg mr-2">🎭</span>
                Role
              </label>
              <div className="relative group">
                <select
                  id="role-filter"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent backdrop-blur-sm transition-all duration-300 hover:bg-white/20 group-hover:shadow-lg appearance-none cursor-pointer"
                >
                  <option value="ALL" className="bg-gray-800 text-white">All Roles</option>
                  <option value="USER" className="bg-gray-800 text-white">Users</option>
                  <option value="ADMIN" className="bg-gray-800 text-white">Administrators</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-white/60">▼</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-end">
              <div className="backdrop-blur-sm bg-white/5 rounded-xl p-3 border border-white/10">
                <div className="text-sm font-bold text-white/90 flex items-center">
                  <span className="text-lg mr-2">📊</span>
                  {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
                </div>
                <div className="mt-2 h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse" 
                       style={{width: `${users.length > 0 ? (filteredUsers.length / users.length) * 100 : 0}%`}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredUsers.map((user) => (
            <div key={user.id} className="group backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg group-hover:animate-wiggle">
                    {(((user.name ?? '').charAt(0)) || ((user.email ?? '').charAt(0)) || '👤').toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{user.name ?? 'Unknown User'}</h3>
                    <p className="text-white/70 text-sm">{user.email ?? '-'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    user.role === 'ADMIN' 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white' 
                      : 'bg-gradient-to-r from-green-500 to-blue-600 text-white'
                  }`}>
                    {user.role === 'ADMIN' ? '👑 Admin' : '🌟 User'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center text-white/80">
                  <span className="text-lg mr-2">📞</span>
                  <span className="text-sm">{user.phone ?? 'No phone'}</span>
                </div>
                <div className="flex items-center text-white/80">
                  <span className="text-lg mr-2">📊</span>
                  <span className="text-sm">{user._count?.bookings ?? 0} bookings</span>
                </div>
                <div className="flex items-center text-white/80">
                  <span className="text-lg mr-2">📅</span>
                  <span className="text-sm">Joined: {user.createdAt ? formatDate(user.createdAt) : '-'}</span>
                </div>
                <div className="flex items-center text-white/80">
                  <span className="text-lg mr-2">🆔</span>
                  <span className="text-sm font-mono">ID: {(user.id ?? '').slice(-8)}</span>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setSelectedUser(user);
                    setShowModal(true);
                  }}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span className="text-sm">✏️</span>
                  Manage
                </button>
                <button
                  onClick={() => handleDeleteUser(user.id)}
                  className="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center"
                >
                  <span className="text-sm">🗑️</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="text-white/80 font-bold flex items-center">
                <span className="text-xl mr-2">📄</span>
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 ${
                    currentPage === 1
                      ? 'bg-white/5 text-white/40 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl hover:scale-105'
                  }`}
                >
                  <span className="text-sm">⬅️</span>
                  Previous
                </button>
                
                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-10 h-10 rounded-xl font-bold transition-all duration-300 ${
                          currentPage === pageNum
                            ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg scale-110'
                            : 'bg-white/10 text-white/80 hover:bg-white/20 hover:scale-105'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 ${
                    currentPage === totalPages
                      ? 'bg-white/5 text-white/40 cursor-not-allowed'
                      : 'bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-600 hover:to-pink-700 shadow-lg hover:shadow-xl hover:scale-105'
                  }`}
                >
                  Next
                  <span className="text-sm">➡️</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Management Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 max-w-lg w-full animate-bounce-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center">
                <span className="text-2xl mr-3">👤</span>
                Manage User
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedUser(null);
                }}
                className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-full hover:from-red-600 hover:to-pink-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-110 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-6">
              {/* User Information */}
              <div className="backdrop-blur-sm bg-white/5 rounded-xl border border-white/10 p-6">
                <h3 className="text-xl font-black text-white bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent mb-4 flex items-center">
                  <span className="text-xl mr-2">📋</span>
                  User Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="backdrop-blur-sm bg-white/5 rounded-lg p-3 border border-white/10">
                    <label className="block text-white/70 text-sm font-bold mb-1 flex items-center">
                      <span className="text-sm mr-1">👤</span>
                      Name
                    </label>
                    <p className="text-white font-bold">{selectedUser.name ?? 'Unknown User'}</p>
                  </div>
                  <div className="backdrop-blur-sm bg-white/5 rounded-lg p-3 border border-white/10">
                    <label className="block text-white/70 text-sm font-bold mb-1 flex items-center">
                      <span className="text-sm mr-1">📧</span>
                      Email
                    </label>
                    <p className="text-white font-bold text-sm">{selectedUser.email ?? '-'}</p>
                  </div>
                  <div className="backdrop-blur-sm bg-white/5 rounded-lg p-3 border border-white/10">
                    <label className="block text-white/70 text-sm font-bold mb-1 flex items-center">
                      <span className="text-sm mr-1">📞</span>
                      Phone
                    </label>
                    <p className="text-white font-bold">{selectedUser.phone ?? 'No phone'}</p>
                  </div>
                  <div className="backdrop-blur-sm bg-white/5 rounded-lg p-3 border border-white/10">
                    <label className="block text-white/70 text-sm font-bold mb-1 flex items-center">
                      <span className="text-sm mr-1">📊</span>
                      Bookings
                    </label>
                    <p className="text-white font-bold">{selectedUser._count?.bookings ?? 0} total</p>
                  </div>
                  <div className="backdrop-blur-sm bg-white/5 rounded-lg p-3 border border-white/10 md:col-span-2">
                    <label className="block text-white/70 text-sm font-bold mb-1 flex items-center">
                      <span className="text-sm mr-1">📅</span>
                      Member Since
                    </label>
                    <p className="text-white font-bold">{selectedUser.createdAt ? formatDate(selectedUser.createdAt) : '-'}</p>
                  </div>
                </div>
              </div>

              {/* Role Management */}
              <div className="backdrop-blur-sm bg-white/5 rounded-xl border border-white/10 p-6">
                <h3 className="text-xl font-black text-white bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 flex items-center">
                  <span className="text-xl mr-2">🎭</span>
                  Role Management
                </h3>
                <div className="flex items-center space-x-4 mb-4 p-3 backdrop-blur-sm bg-white/5 rounded-lg border border-white/10">
                  <span className="text-white/80 font-bold flex items-center">
                    <span className="text-lg mr-2">🏷️</span>
                    Current Role:
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    selectedUser.role === 'ADMIN' 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white' 
                      : 'bg-gradient-to-r from-green-500 to-blue-600 text-white'
                  }`}>
                    {selectedUser.role === 'ADMIN' ? '👑 Administrator' : '🌟 Regular User'}
                  </span>
                </div>
                <div className="space-y-3">
                  {selectedUser.role === 'USER' && (
                    <button
                      onClick={() => handleRoleUpdate(selectedUser.id, 'ADMIN')}
                      disabled={updating}
                      className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="text-lg">👑</span>
                      {updating ? 'Promoting...' : 'Promote to Administrator'}
                    </button>
                  )}
                  {selectedUser.role === 'ADMIN' && (
                    <button
                      onClick={() => handleRoleUpdate(selectedUser.id, 'USER')}
                      disabled={updating}
                      className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-green-600 text-white rounded-xl hover:from-blue-600 hover:to-green-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="text-lg">🌟</span>
                      {updating ? 'Demoting...' : 'Demote to Regular User'}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedUser(null);
                  }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span className="text-lg">❌</span>
                  Close
                </button>
                <button
                  onClick={() => handleDeleteUser(selectedUser.id)}
                  className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span className="text-lg">🗑️</span>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
      
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        
        @keyframes wiggle {
          0%, 7% { transform: rotateZ(0); }
          15% { transform: rotateZ(-15deg); }
          20% { transform: rotateZ(10deg); }
          25% { transform: rotateZ(-10deg); }
          30% { transform: rotateZ(6deg); }
          35% { transform: rotateZ(-4deg); }
          40%, 100% { transform: rotateZ(0); }
        }
        
        @keyframes bounce-in {
          0% { transform: scale(0.3) rotate(6deg); opacity: 0; }
          50% { transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        
        .animate-blob { animation: blob 7s infinite; }
        .animate-wiggle { animation: wiggle 1s ease-in-out; }
        .animate-bounce-in { animation: bounce-in 0.6s ease-out; }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(45deg, #3b82f6, #8b5cf6); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: linear-gradient(45deg, #2563eb, #7c3aed); }
      `}</style>
    </div>
  );
}