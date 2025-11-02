'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  pricePerDay: number;
  quantity?: number;
  image: string | null;
  imageType: string | null;
  imageName?: string | null;
  description: string | null;
  features: string[];
  available: boolean;
  createdAt: string;
  updatedAt?: string;
  _count: {
    bookings: number;
  };
}

interface CarFormData {
  make: string;
  model: string;
  year: number;
  category: string;
  pricePerDay: number;
  available: boolean;
  imageUrl: string;
  features: string[];
  description: string;
  fuelType: string;
  transmission: string;
  seats: number;
}

export default function AdminCarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [formData, setFormData] = useState<CarFormData>({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    category: 'Economy',
    pricePerDay: 0,
    available: true,
    imageUrl: '',
    features: [],
    description: '',
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    seats: 5
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageType, setUploadedImageType] = useState<string | null>(null);
  const [uploadedImageName, setUploadedImageName] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const router = useRouter();

  const itemsPerPage = 10;
  const categories = ['Economy', 'Compact', 'Mid-size', 'Full-size', 'Premium', 'Luxury', 'SUV', 'Van'];
  const fuelTypes = ['Gasoline', 'Diesel', 'Electric', 'Hybrid'];
  const transmissions = ['Automatic', 'Manual'];
  const commonFeatures = [
    'Air Conditioning', 'GPS Navigation', 'Bluetooth', 'USB Ports', 'Backup Camera',
    'Heated Seats', 'Sunroof', 'Leather Seats', 'Cruise Control', 'Keyless Entry',
    'Premium Audio', 'WiFi Hotspot', 'Lane Assist', 'Parking Sensors'
  ];

  useEffect(() => {
    fetchCars();
  }, [currentPage]);

  useEffect(() => {
    filterCars();
  }, [cars, searchTerm, categoryFilter, availabilityFilter]);

  const fetchCars = async () => {
    try {
      const response = await fetch(`/api/cars?page=${currentPage}&limit=${itemsPerPage}&admin=true`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCars(data.cars);
        setTotalPages(Math.ceil(((data.pagination?.total ?? data.total ?? 0) as number) / itemsPerPage));
      } else if (response.status === 401) {
        router.push('/auth/login');
      } else if (response.status === 403) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
      setError('Failed to load cars');
    } finally {
      setLoading(false);
    }
  };

  const filterCars = () => {
    let filtered = cars;

    if (searchTerm) {
      filtered = filtered.filter(car =>
        car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.model.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'ALL') {
      filtered = filtered.filter(car => car.category === categoryFilter);
    }

    if (availabilityFilter !== 'ALL') {
      filtered = filtered.filter(car => 
        availabilityFilter === 'AVAILABLE' ? car.available : !car.available
      );
    }

    setFilteredCars(filtered);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError('');

    try {
      const url = editingCar ? `/api/cars/${editingCar.id}` : '/api/cars';
      const method = editingCar ? 'PUT' : 'POST';
      // Map form fields to API payload
      const payload: any = {
        name: `${formData.make} ${formData.model}`.trim(),
        brand: formData.make,
        model: formData.model,
        year: formData.year,
        category: formData.category,
        transmission: formData.transmission,
        fuelType: formData.fuelType,
        seats: formData.seats,
        pricePerDay: formData.pricePerDay,
        description: formData.description || null,
        features: formData.features || [],
        available: formData.available
      };

      if (uploadedImage && uploadedImageType) {
        payload.image = uploadedImage;
        payload.imageType = uploadedImageType;
        payload.imageName = uploadedImageName || null;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowModal(false);
        setEditingCar(null);
        resetForm();
        fetchCars();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save car');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (carId: string) => {
    if (!confirm('Are you sure you want to delete this car?')) {
      return;
    }

    try {
      const response = await fetch(`/api/cars/${carId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        fetchCars();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete car');
      }
    } catch (error) {
      alert('Failed to delete car');
    }
  };

  const handleEdit = (car: Car) => {
    setEditingCar(car);
    setFormData({
      make: car.brand,
      model: car.model,
      year: car.year,
      category: car.category,
      pricePerDay: car.pricePerDay,
      available: car.available,
      imageUrl: '',
      features: car.features,
      description: car.description || '',
      fuelType: car.fuelType,
      transmission: car.transmission,
      seats: car.seats
    });
    setUploadedImage(null);
    setUploadedImageType(null);
    setUploadedImageName(null);
    if (car.image && car.imageType) {
      setUploadedPreview(`data:${car.imageType};base64,${car.image}`);
    } else {
      setUploadedPreview(null);
    }
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      make: '',
      model: '',
      year: new Date().getFullYear(),
      category: 'Economy',
      pricePerDay: 0,
      available: true,
      imageUrl: '',
      features: [],
      description: '',
      fuelType: 'Gasoline',
      transmission: 'Automatic',
      seats: 5
    });
    setError('');
    setUploadedImage(null);
    setUploadedImageType(null);
    setUploadedImageName(null);
    setUploadedPreview(null);
  };

  // Drag-and-drop and file selection helpers
  const readFileToBase64 = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const commaIndex = result.indexOf(',');
        const base64Payload = commaIndex >= 0 ? result.substring(commaIndex + 1) : result;
        resolve(base64Payload);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    try {
      const base64 = await readFileToBase64(file);
      setUploadedImage(base64);
      setUploadedImageType(file.type);
      setUploadedImageName(file.name);
      setUploadedPreview(`data:${file.type};base64,${base64}`);
      setFormData(prev => ({ ...prev, imageUrl: '' }));
    } catch (err) {
      setError('Failed to read image file. Please try another image.');
    }
  };

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    await handleFilesSelected(e.dataTransfer.files);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFeatureToggle = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        {/* Custom Styles */}
        <style jsx>{`
          @keyframes blob {
            0% { transform: translate(0px, 0px) scale(1); }
            33% { transform: translate(30px, -50px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
            100% { transform: translate(0px, 0px) scale(1); }
          }
          .animate-blob {
            animation: blob 7s infinite;
          }
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          .animation-delay-4000 {
            animation-delay: 4s;
          }
        `}</style>

        <Navbar />
        <div className="relative z-10 flex items-center justify-center h-64">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
            <p className="text-white font-bold">Loading Cars...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Custom Styles */}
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
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animate-wiggle {
          animation: wiggle 2s ease-in-out infinite;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>

      <Navbar />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 mb-8 hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-500">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-black text-white mb-2 bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent flex items-center">
                🚗 Car Management
                <div className="ml-3 w-2 h-2 bg-purple-400 rounded-full animate-ping"></div>
              </h1>
              <p className="text-white/70 text-lg">Manage your vehicle fleet and inventory with style.</p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setEditingCar(null);
                setShowModal(true);
              }}
              className="group bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-110 hover:-translate-y-2 transform font-bold"
            >
              <div className="flex items-center">
                <span className="text-2xl mr-2 group-hover:animate-bounce">➕</span>
                Add New Car
              </div>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-8 mb-8 hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-500">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center">
              🔍 Smart Filters
              <div className="ml-3 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            </h2>
            <p className="text-white/70">Find the perfect vehicle with advanced filtering options.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="group">
              <label htmlFor="search" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                <span className="text-lg mr-2">🔎</span>
                Search
              </label>
              <input
                type="text"
                id="search"
                placeholder="Search by make or model..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
              />
            </div>
            <div className="group">
              <label htmlFor="category-filter" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                <span className="text-lg mr-2">🏷️</span>
                Category
              </label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
              >
                <option value="ALL" className="bg-slate-800 text-white">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category} className="bg-slate-800 text-white">{category}</option>
                ))}
              </select>
            </div>
            <div className="group">
              <label htmlFor="availability-filter" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                <span className="text-lg mr-2">📊</span>
                Availability
              </label>
              <select
                id="availability-filter"
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
              >
                <option value="ALL" className="bg-slate-800 text-white">All Status</option>
                <option value="AVAILABLE" className="bg-slate-800 text-white">Available</option>
                <option value="UNAVAILABLE" className="bg-slate-800 text-white">Unavailable</option>
              </select>
            </div>
            <div className="group flex items-end">
              <div className="backdrop-blur-sm bg-white/10 rounded-xl px-4 py-3 border border-white/20 group-hover:scale-105 transition-all duration-300">
                <div className="text-sm font-bold text-white/90 flex items-center">
                  <span className="text-lg mr-2">📈</span>
                  {filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''} found
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
          {filteredCars.map((car) => (
            <div
              key={car.id}
              className="group backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 overflow-hidden hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 hover:scale-105 hover:-translate-y-2 transform animate-float"
            >
              <div className="relative overflow-hidden">
                {car.image && car.imageType ? (
                  <img
                    src={`data:${car.imageType};base64,${car.image}`}
                    alt={`${car.brand} ${car.model}`}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-48 bg-black/20 flex items-center justify-center text-white/60">
                    No image
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm ${
                    car.available 
                      ? 'bg-green-500/80 text-white' 
                      : 'bg-red-500/80 text-white'
                  }`}>
                    {car.available ? '✅ Available' : '🔧 Unavailable'}
                  </span>
                </div>
                <div className="absolute top-4 right-4">
                  <div className="backdrop-blur-sm bg-black/50 rounded-full px-3 py-1">
                    <span className="text-white font-bold text-sm">📊 {car._count.bookings} bookings</span>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1 group-hover:text-purple-200 transition-colors">
                      {car.brand} {car.model}
                    </h3>
                    <p className="text-white/70 text-sm flex items-center">
                      <span className="mr-2">📅</span>
                      {car.year}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-white bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                      MAD {car.pricePerDay}
                    </div>
                    <div className="text-white/70 text-xs">per day</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="backdrop-blur-sm bg-white/10 rounded-xl p-3 border border-white/20">
                    <div className="text-white/70 text-xs mb-1 flex items-center">
                      <span className="mr-1">🏷️</span>
                      Category
                    </div>
                    <div className="text-white font-bold text-sm">{car.category}</div>
                  </div>
                  <div className="backdrop-blur-sm bg-white/10 rounded-xl p-3 border border-white/20">
                    <div className="text-white/70 text-xs mb-1 flex items-center">
                      <span className="mr-1">⚙️</span>
                      Transmission
                    </div>
                    <div className="text-white font-bold text-sm">{car.transmission}</div>
                  </div>
                  <div className="backdrop-blur-sm bg-white/10 rounded-xl p-3 border border-white/20">
                    <div className="text-white/70 text-xs mb-1 flex items-center">
                      <span className="mr-1">👥</span>
                      Seats
                    </div>
                    <div className="text-white font-bold text-sm">{car.seats}</div>
                  </div>
                  <div className="backdrop-blur-sm bg-white/10 rounded-xl p-3 border border-white/20">
                    <div className="text-white/70 text-xs mb-1 flex items-center">
                      <span className="mr-1">⛽</span>
                      Fuel Type
                    </div>
                    <div className="text-white font-bold text-sm">{car.fuelType}</div>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(car)}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50 flex items-center justify-center"
                  >
                    <span className="mr-2">✏️</span>
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(car.id)}
                    className="bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white px-4 py-2 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/50 flex items-center justify-center"
                  >
                    <span className="animate-wiggle">🗑️</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 p-6 hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-500">
            <div className="flex items-center justify-between">
              <div className="text-white/70 flex items-center">
                <span className="mr-2">📄</span>
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredCars.length)} of {filteredCars.length} cars
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="group bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50 flex items-center"
                >
                  <span className="mr-2 group-hover:animate-bounce">⬅️</span>
                  Previous
                </button>
                
                <div className="flex space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-2 rounded-xl font-bold transition-all duration-300 hover:scale-110 ${
                        currentPage === page
                          ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg shadow-yellow-500/50'
                          : 'bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border border-white/20'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="group bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50 flex items-center"
                >
                  Next
                  <span className="ml-2 group-hover:animate-bounce">➡️</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="backdrop-blur-lg bg-white/10 rounded-2xl border border-white/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-black text-white bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent flex items-center">
                    {editingCar ? '✏️ Edit Car' : '➕ Add New Car'}
                    <div className="ml-3 w-2 h-2 bg-purple-400 rounded-full animate-ping"></div>
                  </h2>
                  <p className="text-white/70 mt-2">
                    {editingCar ? 'Update vehicle information' : 'Add a new vehicle to your fleet'}
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="group bg-red-500/20 hover:bg-red-500/40 text-white p-3 rounded-xl transition-all duration-300 hover:scale-110 hover:rotate-90"
                >
                  <span className="text-xl group-hover:animate-spin">✕</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="group">
                    <label htmlFor="make" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">🚗</span>
                      Make *
                    </label>
                    <input
                      type="text"
                      id="make"
                      value={formData.make}
                      onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      placeholder="Enter car make"
                      required
                    />
                  </div>
                  
                  <div className="group">
                    <label htmlFor="model" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">🔧</span>
                      Model *
                    </label>
                    <input
                      type="text"
                      id="model"
                      value={formData.model}
                      onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      placeholder="Enter car model"
                      required
                    />
                  </div>
                  
                  <div className="group">
                    <label htmlFor="year" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">📅</span>
                      Year *
                    </label>
                    <input
                      type="number"
                      id="year"
                      value={formData.year}
                      onChange={(e) => setFormData(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      min="1900"
                      max={new Date().getFullYear() + 1}
                      required
                    />
                  </div>
                  
                  <div className="group">
                    <label htmlFor="category" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">🏷️</span>
                      Category *
                    </label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      required
                    >
                      {categories.map(category => (
                        <option key={category} value={category} className="bg-slate-800 text-white">{category}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="group">
                    <label htmlFor="pricePerDay" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">💰</span>
                      Price per Day (MAD) *
                    </label>
                    <input
                      type="number"
                      id="pricePerDay"
                      value={formData.pricePerDay}
                      onChange={(e) => setFormData(prev => ({ ...prev, pricePerDay: parseFloat(e.target.value) }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  
                  <div className="group">
                    <label htmlFor="seats" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">👥</span>
                      Seats *
                    </label>
                    <input
                      type="number"
                      id="seats"
                      value={formData.seats}
                      onChange={(e) => setFormData(prev => ({ ...prev, seats: parseInt(e.target.value) }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      min="1"
                      max="15"
                      required
                    />
                  </div>
                  
                  <div className="group">
                    <label htmlFor="fuelType" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">⛽</span>
                      Fuel Type *
                    </label>
                    <select
                      id="fuelType"
                      value={formData.fuelType}
                      onChange={(e) => setFormData(prev => ({ ...prev, fuelType: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      required
                    >
                      {fuelTypes.map(type => (
                        <option key={type} value={type} className="bg-slate-800 text-white">{type}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="group">
                    <label htmlFor="transmission" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                      <span className="text-lg mr-2">⚙️</span>
                      Transmission *
                    </label>
                    <select
                      id="transmission"
                      value={formData.transmission}
                      onChange={(e) => setFormData(prev => ({ ...prev, transmission: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105"
                      required
                    >
                      {transmissions.map(type => (
                        <option key={type} value={type} className="bg-slate-800 text-white">{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="group">
                  <label className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                    <span className="text-lg mr-2">📸</span>
                    Car Image
                  </label>
                  <div
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    className="w-full border-2 border-dashed border-white/20 rounded-xl p-6 text-center hover:border-blue-400 transition-all duration-300 bg-white/5 backdrop-blur-sm group-hover:scale-105"
                  >
                    {uploadedPreview ? (
                      <div className="space-y-4">
                        <img src={uploadedPreview} alt="Preview" className="mx-auto max-h-48 object-contain rounded-xl border border-white/20" />
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            type="button"
                            onClick={() => { setUploadedImage(null); setUploadedImageType(null); setUploadedImageName(null); setUploadedPreview(null); }}
                            className="px-4 py-2 text-sm text-white bg-red-500/20 border border-red-400/50 rounded-xl hover:bg-red-500/40 transition-all duration-300"
                          >
                            🗑️ Remove Image
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="block cursor-pointer">
                        <div className="text-white/70 mb-2">
                          <span className="text-4xl mb-4 block">📸</span>
                          Drag & drop image here, or
                          <span className="text-blue-400 font-bold"> click to upload</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFilesSelected(e.target.files)}
                        />
                      </label>
                    )}
                  </div>
                  <div className="mt-4">
                    <input
                      type="url"
                      id="imageUrl"
                      placeholder="Or paste image URL (optional)"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20"
                    />
                  </div>
                </div>
                
                <div className="group">
                  <label htmlFor="description" className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                    <span className="text-lg mr-2">📝</span>
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 group-hover:scale-105 resize-none"
                    placeholder="Enter car description"
                    rows={3}
                  />
                </div>
                
                <div className="group">
                  <label className="block text-sm font-bold text-white/90 mb-3 flex items-center">
                    <span className="text-lg mr-2">⭐</span>
                    Features
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/20 group-hover:scale-105 transition-all duration-300">
                    {commonFeatures.map(feature => (
                      <label key={feature} className="flex items-center cursor-pointer hover:bg-white/10 p-2 rounded-lg transition-all duration-300">
                        <input
                          type="checkbox"
                          checked={formData.features.includes(feature)}
                          onChange={() => handleFeatureToggle(feature)}
                          className="mr-3 w-4 h-4 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-blue-500 focus:ring-2"
                        />
                        <span className="text-sm text-white/90 font-medium">{feature}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="group">
                  <label className="flex items-center cursor-pointer p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/10 transition-all duration-300 group-hover:scale-105">
                    <input
                      type="checkbox"
                      checked={formData.available}
                      onChange={(e) => setFormData(prev => ({ ...prev, available: e.target.checked }))}
                      className="mr-3 w-5 h-5 text-green-600 bg-white/10 border-white/20 rounded focus:ring-green-500 focus:ring-2"
                    />
                    <span className="text-sm font-bold text-white/90 flex items-center">
                      <span className="text-lg mr-2">✅</span>
                      Available for booking
                    </span>
                  </label>
                </div>

                {error && (
                  <div className="p-4 bg-red-500/20 border border-red-400/50 text-red-200 rounded-xl backdrop-blur-sm">
                    <div className="flex items-center">
                      <span className="text-xl mr-2">⚠️</span>
                      {error}
                    </div>
                  </div>
                )}

                <div className="flex gap-4 pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingCar(null);
                      resetForm();
                    }}
                    className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-gray-500/50 flex items-center justify-center"
                  >
                    <span className="mr-2">❌</span>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 disabled:from-gray-500 disabled:to-gray-600 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/50 flex items-center justify-center disabled:cursor-not-allowed"
                  >
                    {formLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <span className="mr-2">{editingCar ? '💾' : '➕'}</span>
                        {editingCar ? 'Update Car' : 'Add Car'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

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

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(45deg, #667eea, #764ba2);
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(45deg, #764ba2, #667eea);
        }
      `}</style>
    </div>
  );
}