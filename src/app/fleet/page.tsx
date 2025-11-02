'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  Car, 
  Search, 
  Filter, 
  Users, 
  Fuel, 
  Settings, 
  Star,
  ArrowRight,
  Grid,
  List
} from 'lucide-react';

interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: string;
  pricePerDay: number;
  image: string | null;
  imageType: string | null;
  seats: number;
  transmission: string;
  fuelType: string;
  year: number;
  description: string | null;
  features: string[];
  isAvailable: boolean;
}

interface FilterState {
  category: string;
  priceRange: [number, number];
  transmission: string;
  fuelType: string;
  seats: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export default function FleetPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const carsPerPage = 12;

  const [filters, setFilters] = useState<FilterState>({
    category: '',
    priceRange: [0, 1000],
    transmission: '',
    fuelType: '',
    seats: '',
    sortBy: 'name',
    sortOrder: 'asc'
  });

  const categories = ['Economy', 'Compact', 'Mid-size', 'Full-size', 'Premium', 'Luxury', 'SUV', 'Van'];
  const transmissions = ['Manual', 'Automatic'];
  const fuelTypes = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
  const seatOptions = ['2', '4', '5', '7', '8+'];

  useEffect(() => {
    fetchCars();
  }, [currentPage, filters]);

  useEffect(() => {
    applyFilters();
  }, [cars, searchTerm, filters]);

  const fetchCars = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: carsPerPage.toString(),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        ...(filters.category && { category: filters.category }),
        ...(filters.transmission && { transmission: filters.transmission }),
        ...(filters.fuelType && { fuelType: filters.fuelType }),
        ...(filters.seats && { seats: filters.seats }),
        ...(searchTerm && { search: searchTerm })
      });

      const response = await fetch(`/api/cars?${queryParams}`);
      if (response.ok) {
        const data = await response.json();
        setCars(data.cars);
        setTotalPages(Math.ceil(data.total / carsPerPage));
      }
    } catch (error) {
      console.error('Failed to fetch cars:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = cars.filter(car => {
      const matchesSearch = searchTerm === '' || 
        car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.model.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesPrice = car.pricePerDay >= filters.priceRange[0] && 
        car.pricePerDay <= filters.priceRange[1];

      return matchesSearch && matchesPrice;
    });

    setFilteredCars(filtered);
  };

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      priceRange: [0, 1000],
      transmission: '',
      fuelType: '',
      seats: '',
      sortBy: 'name',
      sortOrder: 'asc'
    });
    setSearchTerm('');
    setCurrentPage(1);
  };

  const CarCard = ({ car, isListView = false }: { car: Car; isListView?: boolean }) => (
    <div className={`group bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-500 animate-slideInUp ${
      isListView ? 'flex' : ''
    }`}>
      <div className={`${isListView ? 'w-1/3' : 'h-48'} bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden`}>
        {car.image && car.imageType ? (
          <img
            src={`data:${car.imageType};base64,${car.image}`}
            alt={car.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        ) : (
          <Car className="h-16 w-16 text-gray-400 group-hover:text-diab-red transition-colors duration-300" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      <div className={`p-6 ${isListView ? 'flex-1' : ''}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-semibold text-gray-900 group-hover:text-diab-red transition-colors duration-300">
            {car.brand} {car.model}
          </h3>
          <span className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm animate-bounce-subtle ${
            car.isAvailable 
              ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300' 
              : 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300'
          }`}>
            {car.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
        
        <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
          <span className="bg-gradient-to-r from-diab-silver/20 to-gray-100 px-3 py-1 rounded-full border border-gray-200 font-medium">{car.category}</span>
          <div className="flex items-center hover:text-diab-red transition-colors duration-300">
            <Users className="h-4 w-4 mr-1" />
            <span>{car.seats} seats</span>
          </div>
          <div className="flex items-center hover:text-diab-red transition-colors duration-300">
            <Settings className="h-4 w-4 mr-1" />
            <span>{car.transmission}</span>
          </div>
          <div className="flex items-center hover:text-diab-red transition-colors duration-300">
            <Fuel className="h-4 w-4 mr-1" />
            <span>{car.fuelType}</span>
          </div>
        </div>

        {car.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
            {car.description}
          </p>
        )}

        {car.features && car.features.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {car.features.slice(0, 3).map((feature, index) => (
                <span key={index} className="text-xs bg-gradient-to-r from-diab-red/10 to-diab-red/20 text-diab-red px-3 py-1 rounded-full border border-diab-red/20 font-medium hover:shadow-md transition-shadow duration-300">
                  {feature}
                </span>
              ))}
              {car.features.length > 3 && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  +{car.features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="animate-scale-pulse">
            <span className="text-3xl font-bold bg-gradient-to-r from-diab-red to-red-600 bg-clip-text text-transparent">
              MAD {car.pricePerDay}
            </span>
            <span className="text-gray-500 ml-1">/day</span>
          </div>
          <div className="flex space-x-3">
            <Link
              href={`/fleet/${car.id}`}
              className="border-2 border-diab-red text-diab-red hover:bg-diab-red hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              View Details
            </Link>
            <Link
              href={`/booking?carId=${car.id}`}
              className="bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-300 inline-flex items-center shadow-lg hover:shadow-xl hover:scale-105"
            >
              Book Now
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      
      {/* Header */}
      <section className="relative bg-gradient-to-r from-diab-red via-red-600 to-diab-red text-white py-20 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute top-1/2 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-float" style={{animationDelay: '1s'}}></div>
          <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-white/5 rounded-full blur-xl animate-float" style={{animationDelay: '2s'}}></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-slide-in-up">
              Our Fleet
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto animate-fade-in" style={{animationDelay: '0.3s'}}>
              Choose from our extensive collection of premium vehicles. 
              Find the perfect car for your journey.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="glass-effect-dark shadow-luxury border-b border-gray-700/50 -mt-8 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-diab-red transition-colors" />
              <input
                type="text"
                placeholder="Search cars, brands, models..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
              />
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`group flex items-center space-x-2 px-6 py-3 border border-gray-600 rounded-xl transition-all duration-300 hover-lift ${
                  showFilters 
                    ? 'bg-diab-red border-diab-red text-white' 
                    : 'bg-gray-800/50 text-gray-300 hover:bg-gray-800/70 hover:border-diab-red/50'
                }`}
              >
                <Filter className="h-4 w-4 group-hover:animate-bounce-subtle" />
                <span>Filters</span>
              </button>

              <div className="flex items-center space-x-2 bg-gray-800/50 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 rounded-lg transition-all duration-300 ${
                    viewMode === 'grid' 
                      ? 'bg-diab-red text-white shadow-glow-red' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 rounded-lg transition-all duration-300 ${
                    viewMode === 'list' 
                      ? 'bg-diab-red text-white shadow-glow-red' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-8 p-8 glass-effect-dark rounded-2xl shadow-luxury animate-slide-in-up">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="group">
                  <label className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">Category</label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="group">
                  <label className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">Transmission</label>
                  <select
                    value={filters.transmission}
                    onChange={(e) => handleFilterChange('transmission', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                  >
                    <option value="">All Transmissions</option>
                    {transmissions.map(transmission => (
                      <option key={transmission} value={transmission}>{transmission}</option>
                    ))}
                  </select>
                </div>

                <div className="group">
                  <label className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">Fuel Type</label>
                  <select
                    value={filters.fuelType}
                    onChange={(e) => handleFilterChange('fuelType', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                  >
                    <option value="">All Fuel Types</option>
                    {fuelTypes.map(fuelType => (
                      <option key={fuelType} value={fuelType}>{fuelType}</option>
                    ))}
                  </select>
                </div>

                <div className="group">
                  <label className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">Seats</label>
                  <select
                    value={filters.seats}
                    onChange={(e) => handleFilterChange('seats', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Any Seats</option>
                    {seatOptions.map(seats => (
                      <option key={seats} value={seats}>{seats}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">Price Range: MAD {filters.priceRange[0]} - MAD {filters.priceRange[1]}</label>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={filters.priceRange[1]}
                    onChange={(e) => handleFilterChange('priceRange', [filters.priceRange[0], parseInt(e.target.value)])}
                    className="flex-1 max-w-xs accent-diab-red"
                  />
                </div>
                <button
                  onClick={clearFilters}
                  className="text-diab-red hover:text-red-600 text-sm font-medium transition-colors duration-300 hover:scale-105 transform"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="py-8 relative">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-32 h-32 bg-diab-red/5 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-diab-silver/10 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex items-center justify-between mb-6 bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-white/20 shadow-lg">
            <p className="text-gray-600 font-medium animate-slideInRight">
              Showing <span className="text-diab-red font-bold">{filteredCars.length}</span> of <span className="text-diab-red font-bold">{cars.length}</span> cars
            </p>
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                handleFilterChange('sortBy', sortBy);
                handleFilterChange('sortOrder', sortOrder);
              }}
              className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red bg-white/80 backdrop-blur-sm transition-all duration-300 hover:shadow-md"
            >
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="pricePerDay-asc">Price (Low to High)</option>
              <option value="pricePerDay-desc">Price (High to Low)</option>
              <option value="year-desc">Year (Newest First)</option>
              <option value="year-asc">Year (Oldest First)</option>
            </select>
          </div>

          {isLoading ? (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden animate-pulse border border-white/20">
                  <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 animate-shimmer"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg mb-2 animate-shimmer"></div>
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-2/3 mb-4 animate-shimmer"></div>
                    <div className="h-6 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-1/3 animate-shimmer"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCars.length > 0 ? (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {filteredCars.map((car, index) => (
                <div key={car.id} style={{animationDelay: `${index * 0.1}s`}}>
                  <CarCard car={car} isListView={viewMode === 'list'} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg animate-slideInUp">
              <Car className="h-20 w-20 text-gray-400 mx-auto mb-4 animate-bounce-subtle" />
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">No cars found</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto leading-relaxed">
                Try adjusting your search criteria or filters to find more results.
              </p>
              <button
                onClick={clearFilters}
                className="bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-12">
              <div className="flex space-x-2 bg-white/50 backdrop-blur-sm rounded-xl p-2 border border-white/20 shadow-lg">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-diab-red hover:text-white hover:border-diab-red transition-all duration-300 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                >
                  Previous
                </button>
                {[...Array(totalPages)].map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPage(index + 1)}
                    className={`px-4 py-2 border-2 rounded-lg transition-all duration-300 hover:scale-105 ${
                      currentPage === index + 1
                        ? 'bg-gradient-to-r from-diab-red to-red-600 text-white border-diab-red shadow-lg'
                        : 'border-gray-200 hover:bg-diab-red hover:text-white hover:border-diab-red'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}