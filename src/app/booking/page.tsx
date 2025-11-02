'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  Car, 
  Calendar, 
  MapPin, 
  User, 
  CreditCard, 
  Check, 
  ArrowLeft, 
  ArrowRight,
  Users,
  Fuel,
  Settings,
  Clock,
  Shield
} from 'lucide-react';

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}> 
      <BookingContent />
    </Suspense>
  );
}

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
  features: string[];
}

interface BookingData {
  carId: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  customerDetails: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    drivingLicense: string;
    dateOfBirth: string;
  };
  additionalServices: string[];
  totalPrice: number;
}

const steps = [
  { id: 1, name: 'Car Selection', icon: Car },
  { id: 2, name: 'Dates & Location', icon: Calendar },
  { id: 3, name: 'Customer Details', icon: User },
  { id: 4, name: 'Review & Cash Payment', icon: CreditCard }
];

const additionalServices = [
  { id: 'gps', name: 'GPS Navigation', price: 10, description: 'Built-in GPS navigation system' },
  { id: 'child-seat', name: 'Child Seat', price: 15, description: 'Safety child seat (specify age)' },
  { id: 'additional-driver', name: 'Additional Driver', price: 20, description: 'Add an extra authorized driver' },
  { id: 'insurance-premium', name: 'Premium Insurance', price: 25, description: 'Enhanced coverage with zero deductible' },
  { id: 'fuel-prepaid', name: 'Prepaid Fuel', price: 50, description: 'Return with any fuel level' },
  { id: 'wifi', name: 'Mobile WiFi', price: 8, description: 'Portable WiFi hotspot device' }
];

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [availability, setAvailability] = useState<boolean | null>(null);

  const [bookingData, setBookingData] = useState<BookingData>({
    carId: searchParams.get('carId') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    pickupLocation: "Diab Car's Agency",
    dropoffLocation: "Diab Car's Agency",
    customerDetails: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      drivingLicense: '',
      dateOfBirth: ''
    },
    additionalServices: [],
    totalPrice: 0
  });

  useEffect(() => {
    if (bookingData.carId) {
      fetchCarDetails();
      setCurrentStep(2);
    } else {
      fetchCars();
    }
  }, []);

  useEffect(() => {
    if (bookingData.startDate && bookingData.endDate && selectedCar) {
      checkAvailability();
      calculatePrice();
    }
  }, [bookingData.startDate, bookingData.endDate, selectedCar, bookingData.additionalServices]);

  const fetchCars = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/cars?limit=50&isAvailable=true');
      if (response.ok) {
        const data = await response.json();
        setCars(data.cars);
      }
    } catch (error) {
      console.error('Failed to fetch cars:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCarDetails = async () => {
    try {
      const response = await fetch(`/api/cars/${bookingData.carId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedCar(data.car);
      }
    } catch (error) {
      console.error('Failed to fetch car details:', error);
    }
  };

  const checkAvailability = async () => {
    if (!selectedCar || !bookingData.startDate || !bookingData.endDate) return;

    try {
      const response = await fetch(
        `/api/cars/availability?carId=${selectedCar.id}&startDate=${bookingData.startDate}&endDate=${bookingData.endDate}`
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
    if (!selectedCar || !bookingData.startDate || !bookingData.endDate) return;

    const start = new Date(bookingData.startDate);
    const end = new Date(bookingData.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    
    const carPrice = selectedCar.pricePerDay * days;
    const servicesPrice = bookingData.additionalServices.reduce((total, serviceId) => {
      const service = additionalServices.find(s => s.id === serviceId);
      return total + (service ? service.price * days : 0);
    }, 0);

    setBookingData(prev => ({ ...prev, totalPrice: carPrice + servicesPrice }));
  };

  const handleCarSelect = (car: Car) => {
    setSelectedCar(car);
    setBookingData(prev => ({ ...prev, carId: car.id }));
    setCurrentStep(2);
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmitBooking = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          carId: bookingData.carId,
          startDate: bookingData.startDate,
          endDate: bookingData.endDate,
          pickupLocation: bookingData.pickupLocation,
          dropoffLocation: bookingData.dropoffLocation,
          driverLicense: bookingData.customerDetails.drivingLicense,
          customerDetails: bookingData.customerDetails,
          additionalServices: bookingData.additionalServices,
          totalPrice: bookingData.totalPrice
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/booking/confirmation/${data.booking.id}`);
      } else {
        const errData = await response.json();
        alert(errData.error || errData.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Failed to submit booking:', error);
      alert('Failed to create booking. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-diab-red to-red-600 bg-clip-text text-transparent mb-8 animate-slideInUp">
              Select Your Car
            </h2>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden animate-pulse border border-white/20">
                    <div className="h-56 bg-gradient-to-br from-gray-200 to-gray-300 shimmer"></div>
                    <div className="p-6">
                      <div className="h-6 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg mb-3 shimmer"></div>
                      <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-2/3 shimmer"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {cars.map((car, index) => (
                  <div
                    key={car.id}
                    onClick={() => handleCarSelect(car)}
                    className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 cursor-pointer border border-white/20 hover:border-diab-red/30 hover:scale-105 animate-slideInUp"
                    style={{animationDelay: `${index * 0.1}s`}}
                  >
                    <div className="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                      {car.image && car.imageType ? (
                        <img
                          src={`data:${car.imageType};base64,${car.image}`}
                          alt={car.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Car className="h-20 w-20 text-gray-400 group-hover:text-diab-red transition-colors duration-300" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-diab-red transition-colors duration-300">
                        {car.brand} {car.model}
                      </h3>
                      <div className="flex items-center flex-wrap gap-3 mb-4 text-sm">
                        <span className="bg-gradient-to-r from-diab-red/10 to-red-100 text-diab-red px-3 py-1 rounded-full font-medium border border-diab-red/20">
                          {car.category}
                        </span>
                        <div className="flex items-center text-gray-600 hover:text-diab-red transition-colors duration-300">
                          <Users className="h-4 w-4 mr-1" />
                          <span>{car.seats}</span>
                        </div>
                        <div className="flex items-center text-gray-600 hover:text-diab-red transition-colors duration-300">
                          <Settings className="h-4 w-4 mr-1" />
                          <span>{car.transmission}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-3xl font-bold bg-gradient-to-r from-diab-red to-red-600 bg-clip-text text-transparent">
                            MAD {car.pricePerDay}
                          </span>
                          <span className="text-gray-500 ml-1">/day</span>
                        </div>
                        <button className="bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl">
                          Select
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-diab-red to-red-600 bg-clip-text text-transparent mb-8 animate-slideInUp">
              Dates & Location
            </h2>
            
            {selectedCar && (
              <div className="bg-gradient-to-r from-diab-red/5 via-white to-diab-silver/5 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-diab-red/20 shadow-xl animate-slideInUp" style={{animationDelay: '0.2s'}}>
                <div className="flex items-center space-x-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
                    {selectedCar.image && selectedCar.imageType ? (
                      <img
                        src={`data:${selectedCar.imageType};base64,${selectedCar.image}`}
                        alt={selectedCar.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Car className="h-10 w-10 text-diab-red" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {selectedCar.brand} {selectedCar.model}
                    </h3>
                    <p className="text-lg font-semibold bg-gradient-to-r from-diab-red to-red-600 bg-clip-text text-transparent">
                      MAD {selectedCar.pricePerDay}/day
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="animate-slideInUp" style={{animationDelay: '0.4s'}}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <Calendar className="inline h-5 w-5 mr-2 text-diab-red" />
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={bookingData.startDate}
                  onChange={(e) => setBookingData(prev => ({ ...prev, startDate: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-diab-red focus:ring-4 focus:ring-diab-red/20 transition-all duration-300 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl"
                  required
                />
              </div>
              <div className="animate-slideInUp" style={{animationDelay: '0.5s'}}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <Calendar className="inline h-5 w-5 mr-2 text-diab-red" />
                  Return Date
                </label>
                <input
                  type="date"
                  value={bookingData.endDate}
                  onChange={(e) => setBookingData(prev => ({ ...prev, endDate: e.target.value }))}
                  min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-diab-red focus:ring-4 focus:ring-diab-red/20 transition-all duration-300 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="animate-slideInUp" style={{animationDelay: '0.6s'}}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <MapPin className="inline h-5 w-5 mr-2 text-diab-red" />
                  Pickup Location
                </label>
                <input
                  type="text"
                  value={bookingData.pickupLocation}
                  readOnly
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-100 cursor-not-allowed"
                />
              </div>
              <div className="animate-slideInUp" style={{animationDelay: '0.7s'}}>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <MapPin className="inline h-5 w-5 mr-2 text-diab-red" />
                  Dropoff Location
                </label>
                <input
                  type="text"
                  value={bookingData.dropoffLocation}
                  readOnly
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-100 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Availability Status */}
            {bookingData.startDate && bookingData.endDate && availability !== null && (
              <div className="mb-6">
                {availability ? (
                  <div className="flex items-center space-x-2 text-green-600 bg-green-50 p-3 rounded-md">
                    <Check className="h-5 w-5" />
                    <span>Car is available for selected dates</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-md">
                    <Clock className="h-5 w-5" />
                    <span>Car is not available for selected dates</span>
                  </div>
                )}
              </div>
            )}

            {/* Additional Services */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Services</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {additionalServices.map((service) => (
                  <div key={service.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={bookingData.additionalServices.includes(service.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setBookingData(prev => ({
                                ...prev,
                                additionalServices: [...prev.additionalServices, service.id]
                              }));
                            } else {
                              setBookingData(prev => ({
                                ...prev,
                                additionalServices: prev.additionalServices.filter(id => id !== service.id)
                              }));
                            }
                          }}
                          className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="font-medium text-gray-900">{service.name}</span>
                      </label>
                    <span className="text-blue-600 font-semibold">MAD {service.price}/day</span>
                    </div>
                    <p className="text-sm text-gray-600">{service.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <input
                  type="text"
                  value={bookingData.customerDetails.firstName}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    customerDetails: { ...prev.customerDetails, firstName: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input
                  type="text"
                  value={bookingData.customerDetails.lastName}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    customerDetails: { ...prev.customerDetails, lastName: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={bookingData.customerDetails.email}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    customerDetails: { ...prev.customerDetails, email: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input
                  type="tel"
                  value={bookingData.customerDetails.phone}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    customerDetails: { ...prev.customerDetails, phone: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Driving License Number</label>
                <input
                  type="text"
                  value={bookingData.customerDetails.drivingLicense}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    customerDetails: { ...prev.customerDetails, drivingLicense: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={bookingData.customerDetails.dateOfBirth}
                  onChange={(e) => setBookingData(prev => ({
                    ...prev,
                    customerDetails: { ...prev.customerDetails, dateOfBirth: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Review & Payment</h2>
            
            {/* Booking Summary */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
              
              {selectedCar && (
                <div className="mb-4">
                  <div className="flex items-center space-x-4 mb-2">
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                      {selectedCar.image && selectedCar.imageType ? (
                        <img
                          src={`data:${selectedCar.imageType};base64,${selectedCar.image}`}
                          alt={selectedCar.name}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <Car className="h-8 w-8 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {selectedCar.brand} {selectedCar.model}
                      </h4>
                      <p className="text-gray-600">{selectedCar.category}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Pickup Date:</span>
                  <span>{new Date(bookingData.startDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Return Date:</span>
                  <span>{new Date(bookingData.endDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pickup Location:</span>
                  <span>{bookingData.pickupLocation}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dropoff Location:</span>
                  <span>{bookingData.dropoffLocation}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{bookingData.customerDetails.firstName} {bookingData.customerDetails.lastName}</span>
                </div>
              </div>

              {bookingData.additionalServices.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Additional Services:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {bookingData.additionalServices.map(serviceId => {
                      const service = additionalServices.find(s => s.id === serviceId);
                      return service ? (
                        <li key={serviceId} className="flex justify-between">
                          <span>{service.name}</span>
                <span>MAD {service.price}/day</span>
                        </li>
                      ) : null;
                    })}
                  </ul>
                </div>
              )}

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Price:</span>
                <span className="text-blue-600">MAD {bookingData.totalPrice}</span>
                </div>
              </div>
            </div>

            {/* Cash Payment Notice */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-3">Payment Method</h3>
              <p className="text-sm text-green-800">
                This booking uses cash payment. Please bring cash and a valid ID when picking up the car. No online payment is required.
              </p>
              <div className="mt-4 text-sm text-green-800">
                - Security deposit may be required at pickup.
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedCar !== null;
      case 2:
        return bookingData.startDate && bookingData.endDate && 
               bookingData.pickupLocation && bookingData.dropoffLocation &&
               availability === true;
      case 3:
        return Object.values(bookingData.customerDetails).every(value => value.trim() !== '');
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-diab-red/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-diab-silver/10 rounded-full blur-3xl animate-float" style={{animationDelay: '3s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-diab-red/5 to-diab-silver/5 rounded-full blur-3xl animate-rotate-slow"></div>
      </div>
      
      <Navbar />
      
      {/* Header */}
      <section className="bg-gradient-to-r from-diab-black via-gray-900 to-diab-black text-white py-16 relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" 
               style={{
                 backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                 animation: 'gradient-shift 8s ease-in-out infinite'
               }}>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <h1 className="text-4xl md:text-6xl font-bold text-center bg-gradient-to-r from-white via-diab-silver to-white bg-clip-text text-transparent animate-slideInUp">
            Book Your Car
          </h1>
          <p className="text-xl text-center mt-4 text-gray-300 animate-slideInUp" style={{animationDelay: '0.2s'}}>
            Complete your reservation in just a few simple steps
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        {/* Progress Steps */}
        <div className="mb-12 animate-slideInUp" style={{animationDelay: '0.4s'}}>
          <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-500 ${
                  currentStep >= step.id 
                    ? 'bg-gradient-to-r from-diab-red to-red-600 border-diab-red text-white shadow-lg scale-110' 
                    : 'border-gray-300 text-gray-500 hover:border-diab-red/50'
                }`}>
                  {currentStep > step.id ? (
                    <Check className="h-6 w-6 animate-bounce-subtle" />
                  ) : (
                    <step.icon className="h-6 w-6" />
                  )}
                </div>
                <span className={`ml-3 text-sm font-medium transition-colors duration-300 ${
                  currentStep >= step.id ? 'text-diab-red' : 'text-gray-500'
                }`}>
                  {step.name}
                </span>
                {index < steps.length - 1 && (
                  <div className={`w-20 h-1 mx-6 rounded-full transition-all duration-500 ${
                    currentStep > step.id ? 'bg-gradient-to-r from-diab-red to-red-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-8 border border-white/20 animate-slideInUp" style={{animationDelay: '0.6s'}}>
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between animate-slideInUp" style={{animationDelay: '0.8s'}}>
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="flex items-center px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-diab-red hover:text-white hover:border-diab-red disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 disabled:hover:scale-100 shadow-lg"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Previous
          </button>
          
          {currentStep < steps.length ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center px-8 py-3 bg-gradient-to-r from-diab-red to-red-600 text-white rounded-xl hover:from-red-600 hover:to-diab-red disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 disabled:hover:scale-100 shadow-xl hover:shadow-2xl"
            >
              Next
              <ArrowRight className="h-5 w-5 ml-2" />
            </button>
          ) : (
            <button
              onClick={handleSubmitBooking}
              disabled={!canProceed() || isLoading}
              className="flex items-center px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 disabled:hover:scale-100 shadow-xl hover:shadow-2xl"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  Complete Booking
                  <Check className="h-5 w-5 ml-2" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}