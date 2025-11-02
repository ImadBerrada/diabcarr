'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
}

interface PricingRule {
  id: string;
  carId: string;
  startDate: string;
  endDate: string;
  multiplier: number;
  description: string;
  createdAt: string;
  car: Car;
}

interface PricingFormData {
  carId: string;
  startDate: string;
  endDate: string;
  multiplier: number;
  description: string;
}

export default function AdminPricingPage() {
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState<PricingRule | null>(null);
  const [formData, setFormData] = useState<PricingFormData>({
    carId: '',
    startDate: '',
    endDate: '',
    multiplier: 1.0,
    description: ''
  });
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const router = useRouter();

  const itemsPerPage = 10;

  useEffect(() => {
    fetchPricingRules();
    fetchCars();
  }, [currentPage]);

  const fetchPricingRules = async () => {
    try {
      const response = await fetch(`/api/pricing?page=${currentPage}&limit=${itemsPerPage}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        const safeRules = Array.isArray(data?.rules) ? data.rules : [];
        setPricingRules(safeRules);
        const total = Number(data?.total);
        setTotalPages(Number.isFinite(total) ? Math.max(1, Math.ceil(total / itemsPerPage)) : 1);
      } else if (response.status === 401) {
        router.push(`/auth/login?returnTo=${encodeURIComponent('/admin/pricing')}`);
      } else if (response.status === 403) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching pricing rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCars = async () => {
    try {
      const response = await fetch('/api/cars?limit=100', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCars(Array.isArray(data?.cars) ? data.cars : []);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');

    try {
      const url = editingRule ? `/api/pricing/${editingRule.id}` : '/api/pricing';
      const method = editingRule ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowModal(false);
        setEditingRule(null);
        resetForm();
        fetchPricingRules();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save pricing rule');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this pricing rule?')) {
      return;
    }

    try {
      const response = await fetch(`/api/pricing/${ruleId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        fetchPricingRules();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete pricing rule');
      }
    } catch (error) {
      alert('Failed to delete pricing rule');
    }
  };

  const handleEdit = (rule: PricingRule) => {
    setEditingRule(rule);
    setFormData({
      carId: rule.carId,
      startDate: (rule.startDate || '').split('T')[0],
      endDate: (rule.endDate || '').split('T')[0],
      multiplier: rule.multiplier,
      description: rule.description
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      carId: '',
      startDate: '',
      endDate: '',
      multiplier: 1.0,
      description: ''
    });
    setError('');
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getMultiplierColor = (multiplier: number) => {
    if (multiplier > 1.5) return 'bg-red-100 text-red-800';
    if (multiplier > 1.2) return 'bg-orange-100 text-orange-800';
    if (multiplier > 1.0) return 'bg-yellow-100 text-yellow-800';
    if (multiplier < 1.0) return 'bg-green-100 text-green-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>
        
        <Navbar />
        <div className="flex items-center justify-center h-64 relative z-10">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 flex flex-col items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-white/30 border-t-white mb-4"></div>
            <div className="text-white font-bold text-xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Loading Pricing Rules...
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>
      
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Header */}
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 mb-8 hover:bg-white/20 transition-all duration-300">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center">
                <span className="text-4xl mr-4">💰</span>
                Pricing Management
              </h1>
              <p className="text-white/80 mt-3 text-lg font-bold flex items-center">
                <span className="text-xl mr-2">⚡</span>
                Manage dynamic pricing rules and seasonal adjustments with style!
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setEditingRule(null);
                setShowModal(true);
              }}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl hover:from-green-600 hover:to-blue-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-3"
            >
              <span className="text-xl">➕</span>
              Add Pricing Rule
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{Array.isArray(pricingRules) ? pricingRules.length : 0}</div>
                <div className="text-white/80 text-sm font-bold uppercase tracking-wider">Total Rules</div>
              </div>
              <div className="text-4xl group-hover:animate-wiggle">📊</div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(((Array.isArray(pricingRules) ? pricingRules.length : 0) / 10) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-black text-white bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                  {(Array.isArray(pricingRules) ? pricingRules : []).filter(r => new Date(r.endDate) >= new Date()).length}
                </div>
                <div className="text-white/80 text-sm font-bold uppercase tracking-wider">Active Rules</div>
              </div>
              <div className="text-4xl group-hover:animate-wiggle">✅</div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-1000"
                style={{ width: `${(Array.isArray(pricingRules) ? pricingRules.length : 0) > 0 ? ((Array.isArray(pricingRules) ? pricingRules : []).filter(r => new Date(r.endDate) >= new Date()).length / (Array.isArray(pricingRules) ? pricingRules.length : 1)) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-black text-white bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                  {(Array.isArray(pricingRules) ? pricingRules : []).filter(r => r.multiplier > 1.0).length}
                </div>
                <div className="text-white/80 text-sm font-bold uppercase tracking-wider">Price Increases</div>
              </div>
              <div className="text-4xl group-hover:animate-wiggle">📈</div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-1000"
                style={{ width: `${(Array.isArray(pricingRules) ? pricingRules.length : 0) > 0 ? ((Array.isArray(pricingRules) ? pricingRules : []).filter(r => r.multiplier > 1.0).length / (Array.isArray(pricingRules) ? pricingRules.length : 1)) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-black text-white bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  {(Array.isArray(pricingRules) ? pricingRules : []).filter(r => r.multiplier < 1.0).length}
                </div>
                <div className="text-white/80 text-sm font-bold uppercase tracking-wider">Discounts</div>
              </div>
              <div className="text-4xl group-hover:animate-wiggle">💰</div>
            </div>
            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000"
                style={{ width: `${(Array.isArray(pricingRules) ? pricingRules.length : 0) > 0 ? ((Array.isArray(pricingRules) ? pricingRules : []).filter(r => r.multiplier < 1.0).length / (Array.isArray(pricingRules) ? pricingRules.length : 1)) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Pricing Rules Cards */}
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 mb-8">
          <h2 className="text-2xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-6 flex items-center">
            <span className="text-2xl mr-3">🎯</span>
            Pricing Rules
          </h2>
          
          {(Array.isArray(pricingRules) ? pricingRules : []).length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-white/80 text-xl font-bold">No pricing rules found</p>
              <p className="text-white/60 mt-2">Create your first pricing rule to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {(Array.isArray(pricingRules) ? pricingRules : []).map((rule) => {
                const isActive = new Date(rule.endDate) >= new Date() && new Date(rule.startDate) <= new Date();
                const isUpcoming = new Date(rule.startDate) > new Date();
                const isExpired = new Date(rule.endDate) < new Date();
                
                return (
                  <div
                    key={rule.id}
                    className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:bg-white/20 transition-all duration-300 hover:scale-105 group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {rule.multiplier > 1.5 ? '🔥' : 
                           rule.multiplier > 1.0 ? '📈' : 
                           rule.multiplier < 1.0 ? '💰' : '⚡'}
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {(rule.car?.make ?? '-') + ' ' + (rule.car?.model ?? '-')}
                          </h3>
                          <p className="text-white/60 text-sm">{rule.car?.year ?? '-'}</p>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                        isActive ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                        isUpcoming ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                        'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                      }`}>
                        {isActive ? '✅ Active' : isUpcoming ? '🔜 Upcoming' : '❌ Expired'}
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-white/80 text-sm font-bold flex items-center">
                          <span className="mr-2">📊</span>
                          Multiplier
                        </span>
                        <span className={`font-bold text-lg px-2 py-1 rounded-lg ${
                          rule.multiplier > 1 ? 'bg-red-500/20 text-red-300' : 
                          rule.multiplier < 1 ? 'bg-green-500/20 text-green-300' : 'bg-white/20 text-white'
                        }`}>
                          {rule.multiplier > 1 ? '📈' : rule.multiplier < 1 ? '📉' : '➡️'} {rule.multiplier}x
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-white/80 text-sm font-bold flex items-center">
                          <span className="mr-2">📅</span>
                          Date Range
                        </span>
                        <span className="text-white font-bold text-sm">
                          {formatDate(rule.startDate)} - {formatDate(rule.endDate)}
                        </span>
                      </div>

                      {rule.description && (
                        <div className="bg-white/10 rounded-lg p-3 border border-white/20">
                          <span className="text-white/80 text-sm font-bold flex items-center mb-2">
                            <span className="mr-2">📝</span>
                            Description
                          </span>
                          <p className="text-white text-sm">{rule.description}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(rule)}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-bold text-sm flex items-center justify-center gap-2 hover:scale-105"
                      >
                        <span>✏️</span>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(rule.id)}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-300 font-bold text-sm flex items-center justify-center gap-2 hover:scale-105"
                      >
                        <span>🗑️</span>
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6">
            <div className="flex items-center justify-between">
              <div className="text-white/80 font-bold flex items-center">
                <span className="text-xl mr-2">📄</span>
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, (Array.isArray(pricingRules) ? pricingRules.length : 0))} of {Array.isArray(pricingRules) ? pricingRules.length : 0} rules
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 ${
                    currentPage === 1
                      ? 'bg-white/10 text-white/50 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:scale-105 shadow-lg hover:shadow-xl'
                  }`}
                >
                  <span>⬅️</span>
                  Previous
                </button>
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages || 1 }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-xl font-bold transition-all duration-300 ${
                        currentPage === page
                          ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg scale-110'
                          : 'bg-white/10 text-white/80 hover:bg-white/20 hover:scale-105'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 ${
                    currentPage === totalPages
                      ? 'bg-white/10 text-white/50 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:scale-105 shadow-lg hover:shadow-xl'
                  }`}
                >
                  Next
                  <span>➡️</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-bounce-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center">
                <span className="text-2xl mr-3">{editingRule ? '✏️' : '➕'}</span>
                {editingRule ? 'Edit Pricing Rule' : 'Add New Pricing Rule'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingRule(null);
                  resetForm();
                }}
                className="text-white/80 hover:text-white text-2xl hover:scale-110 transition-all duration-300"
              >
                ❌
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="carId" className="block text-white/80 text-sm font-bold mb-2 flex items-center">
                    <span className="mr-2">🚗</span>
                    Car *
                  </label>
                  <select
                    id="carId"
                    value={formData.carId}
                    onChange={(e) => setFormData(prev => ({ ...prev, carId: e.target.value }))}
                    className="w-full px-4 py-3 backdrop-blur-lg bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    required
                  >
                    <option value="" className="bg-gray-800">Select a car</option>
                    {cars.map(car => (
                      <option key={car.id} value={car.id} className="bg-gray-800">
                        {car.make} {car.model} ({car.year})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label htmlFor="startDate" className="block text-white/80 text-sm font-bold mb-2 flex items-center">
                    <span className="mr-2">📅</span>
                    Start Date *
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-4 py-3 backdrop-blur-lg bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="endDate" className="block text-white/80 text-sm font-bold mb-2 flex items-center">
                    <span className="mr-2">🏁</span>
                    End Date *
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full px-4 py-3 backdrop-blur-lg bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    required
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="multiplier" className="block text-white/80 text-sm font-bold mb-2 flex items-center">
                    <span className="mr-2">📊</span>
                    Price Multiplier *
                  </label>
                  <input
                    type="number"
                    id="multiplier"
                    value={formData.multiplier}
                    onChange={(e) => setFormData(prev => ({ ...prev, multiplier: parseFloat(e.target.value) }))}
                    className="w-full px-4 py-3 backdrop-blur-lg bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    min="0.1"
                    max="10"
                    step="0.1"
                    placeholder="1.0"
                    required
                  />
                  <p className="text-white/60 text-xs mt-2 flex items-center">
                    <span className="mr-2">
                      {formData.multiplier > 1 ? '📈' : 
                       formData.multiplier < 1 ? '📉' : '➡️'}
                    </span>
                    {formData.multiplier > 1 ? 'Price increase' : 
                     formData.multiplier < 1 ? 'Discount applied' : 'Normal pricing'}
                    {formData.multiplier !== 1 && (
                      <span className="ml-2 font-bold">
                        ({formData.multiplier > 1 ? '+' : ''}{((formData.multiplier - 1) * 100).toFixed(0)}%)
                      </span>
                    )}
                  </p>
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-white/80 text-sm font-bold mb-2 flex items-center">
                    <span className="mr-2">📝</span>
                    Description *
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-3 backdrop-blur-lg bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 resize-none"
                    rows={3}
                    placeholder="e.g., Holiday season pricing, Summer discount, Special event rate..."
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="backdrop-blur-lg bg-red-500/20 border border-red-500/30 text-red-200 rounded-xl p-4 flex items-center">
                  <span className="text-xl mr-3">⚠️</span>
                  <div>
                    <div className="font-bold">Error</div>
                    <div className="text-sm">{error}</div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingRule(null);
                    resetForm();
                  }}
                  className="flex-1 px-6 py-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all duration-300 font-bold border border-white/20 hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span>❌</span>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl hover:from-green-600 hover:to-blue-700 transition-all duration-300 font-bold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  <span>{formLoading ? '⏳' : (editingRule ? '💾' : '➕')}</span>
                  {formLoading ? 'Saving...' : (editingRule ? 'Update Rule' : 'Add Rule')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
      
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        
        @keyframes wiggle {
          0%, 7% {
            transform: rotateZ(0);
          }
          15% {
            transform: rotateZ(-15deg);
          }
          20% {
            transform: rotateZ(10deg);
          }
          25% {
            transform: rotateZ(-10deg);
          }
          30% {
            transform: rotateZ(6deg);
          }
          35% {
            transform: rotateZ(-4deg);
          }
          40%, 100% {
            transform: rotateZ(0);
          }
        }
        
        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animate-wiggle {
          animation: wiggle 1s ease-in-out;
        }
        
        .animate-bounce-in {
          animation: bounce-in 0.6s ease-out;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        /* Custom Scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
          border-radius: 10px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(45deg, #764ba2 0%, #667eea 100%);
        }
      `}</style>
    </div>
  );
}