'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  Car, 
  Users, 
  Fuel, 
  Settings, 
  Calendar,
  MapPin,
  Star,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Shield,
  Clock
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
  mileage: number | null;
  engineSize: string | null;
  color: string | null;
  licensePlate: string | null;
}

interface PriceRule {
  id: string;
  startDate: string;
  endDate: string;
  pricePerDay: number;
  description: string | null;
}

export default function CarDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [car, setCar] = useState<Car | null>(null);
  const [priceRules, setPriceRules] = useState<PriceRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDates, setSelectedDates] = useState({
    startDate: '',
    endDate: ''
  });
  const [availability, setAvailability] = useState<boolean | null>(null);
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchCarDetails();
      fetchPriceRules();
    }
  }, [params.id]);

  useEffect(() => {
    if (selectedDates.startDate && selectedDates.endDate && car) {
      checkAvailability();
      calculatePrice();
    }
  }, [selectedDates, car]);

  const fetchCarDetails = async () => {
    try {
      const response = await fetch(`/api/cars/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setCar(data.car);
      } else if (response.status === 404) {
        router.push('/fleet');
      }
    } catch (error) {
      console.error('Failed to fetch car details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPriceRules = async () => {
    try {
      const response = await fetch(`/api/pricing?carId=${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setPriceRules(data.priceRules);
      }
    } catch (error) {
      console.error('Failed to fetch price rules:', error);
    }
  };

  const checkAvailability = async () => {
    try {
      const response = await fetch(
        `/api/cars/availability?carId=${params.id}&startDate=${selectedDates.startDate}&endDate=${selectedDates.endDate}`
      );
      if (response.ok) {
        const data = await response.json();
        setAvailability(data.available);
      }
    } catch (error) {
      console.error('Failed to check availability:', error);
    }
  };

  const calculatePrice = () => {
    if (!car || !selectedDates.startDate || !selectedDates.endDate) return;

    const start = new Date(selectedDates.startDate);
    const end = new Date(selectedDates.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    let totalPrice = 0;
    let currentDate = new Date(start);

    for (let i = 0; i < days; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const applicableRule = priceRules.find(rule => 
        dateStr >= rule.startDate && dateStr <= rule.endDate
      );
      
      const dayPrice = applicableRule ? applicableRule.pricePerDay : car.pricePerDay;
      totalPrice += dayPrice;
      
      currentDate.setDate(currentDate.getDate() + 1);
    }

    setCalculatedPrice(totalPrice);
  };

  const handleBooking = () => {
    const bookingUrl = `/booking?carId=${car?.id}&startDate=${selectedDates.startDate}&endDate=${selectedDates.endDate}`;
    router.push(bookingUrl);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-200 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Car Not Found</h1>
          <p className="text-gray-600 mb-4">The car you're looking for doesn't exist.</p>
          <Link
            href="/fleet"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Back to Fleet
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <Link href="/fleet" className="hover:text-blue-600">Fleet</Link>
            <span>/</span>
            <span className="text-gray-900">{car.brand} {car.model}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Fleet
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Car Image */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="h-96 bg-gray-200 flex items-center justify-center">
              {car.image && car.imageType ? (
                <img
                  src={`data:${car.imageType};base64,${car.image}`}
                  alt={car.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Car className="h-24 w-24 text-gray-400" />
              )}
            </div>
          </div>

          {/* Car Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-gray-900">
                {car.brand} {car.model}
              </h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                car.isAvailable 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {car.isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>

            <div className="flex items-center space-x-4 mb-6 text-sm text-gray-500">
              <span className="bg-gray-100 px-3 py-1 rounded">{car.category}</span>
              <span>{car.year}</span>
              {car.color && <span>{car.color}</span>}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-gray-400" />
                <span>{car.seats} Seats</span>
              </div>
              <div className="flex items-center space-x-2">
                <Settings className="h-5 w-5 text-gray-400" />
                <span>{car.transmission}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Fuel className="h-5 w-5 text-gray-400" />
                <span>{car.fuelType}</span>
              </div>
              {car.mileage && (
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">📊</span>
                  <span>{car.mileage} km</span>
                </div>
              )}
            </div>

            {car.description && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600">{car.description}</p>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Features</h3>
              <div className="grid grid-cols-2 gap-2">
                {car.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-gray-600">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="text-center mb-4">
                <span className="text-3xl font-bold text-blue-600">
                  MAD {car.pricePerDay}
                </span>
                <span className="text-gray-500 ml-1">/day</span>
              </div>
              
              {/* Date Selection */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    value={selectedDates.startDate}
                    onChange={(e) => setSelectedDates(prev => ({ ...prev, startDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={selectedDates.endDate}
                    onChange={(e) => setSelectedDates(prev => ({ ...prev, endDate: e.target.value }))}
                    min={selectedDates.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Availability Status */}
              {selectedDates.startDate && selectedDates.endDate && (
                <div className="mb-4">
                  {availability === true && (
                    <div className="flex items-center space-x-2 text-green-600 bg-green-50 p-3 rounded-md">
                      <Check className="h-5 w-5" />
                      <span>Available for selected dates</span>
                    </div>
                  )}
                  {availability === false && (
                    <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-md">
                      <X className="h-5 w-5" />
                      <span>Not available for selected dates</span>
                    </div>
                  )}
                </div>
              )}

              {/* Price Calculation */}
              {calculatedPrice && (
                <div className="mb-4 p-3 bg-blue-50 rounded-md">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Price:</span>
                    <span className="text-xl font-bold text-blue-600">
                      MAD {calculatedPrice}
                    </span>
                  </div>
                </div>
              )}

              <button
                onClick={handleBooking}
                disabled={!car.isAvailable || availability === false || !selectedDates.startDate || !selectedDates.endDate}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors inline-flex items-center justify-center"
              >
                Book This Car
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Fully Insured</h3>
            <p className="text-gray-600">Comprehensive insurance coverage included with every rental.</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Clock className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">24/7 Support</h3>
            <p className="text-gray-600">Round-the-clock customer support for your peace of mind.</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <MapPin className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Flexible Pickup</h3>
            <p className="text-gray-600">Multiple pickup locations available for your convenience.</p>
          </div>
        </div>

        {/* Special Pricing */}
        {priceRules.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Special Pricing</h3>
            <div className="space-y-3">
              {priceRules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-md">
                  <div>
                    <span className="font-medium text-gray-900">
                      {new Date(rule.startDate).toLocaleDateString()} - {new Date(rule.endDate).toLocaleDateString()}
                    </span>
                    {rule.description && (
                      <p className="text-sm text-gray-600">{rule.description}</p>
                    )}
                  </div>
                  <span className="text-lg font-bold text-yellow-600">
                    MAD {rule.pricePerDay}/day
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}