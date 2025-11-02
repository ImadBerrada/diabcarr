'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  CheckCircle, 
  Car, 
  Calendar, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  CreditCard,
  Download,
  Share2,
  ArrowLeft,
  Clock,
  AlertCircle
} from 'lucide-react';

interface Booking {
  id: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  totalPrice: number;
  status: string;
  additionalServices?: string[];
  createdAt: string;
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  car: {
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
  };
}

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-blue-100 text-blue-800'
};

const statusIcons = {
  PENDING: Clock,
  CONFIRMED: CheckCircle,
  CANCELLED: AlertCircle,
  COMPLETED: CheckCircle
};

const additionalServices = [
  { id: 'gps', name: 'GPS Navigation', price: 10 },
  { id: 'child-seat', name: 'Child Seat', price: 15 },
  { id: 'additional-driver', name: 'Additional Driver', price: 20 },
  { id: 'insurance-premium', name: 'Premium Insurance', price: 25 },
  { id: 'fuel-prepaid', name: 'Prepaid Fuel', price: 50 },
  { id: 'wifi', name: 'Mobile WiFi', price: 8 }
];

const locationNames = {
  'airport': 'Airport Terminal',
  'downtown': 'Downtown Office',
  'north-branch': 'North Branch',
  'south-branch': 'South Branch',
  'hotel-delivery': 'Hotel Delivery',
  'hotel-pickup': 'Hotel Pickup'
};

export default function BookingConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBookingDetails();
  }, [params.id]);

  const fetchBookingDetails = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/bookings/${params.id}`);
      
      if (response.ok) {
        const data = await response.json();
        setBooking(data.booking);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch booking details');
      }
    } catch (error) {
      console.error('Failed to fetch booking:', error);
      setError('Failed to fetch booking details');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateDays = () => {
    if (!booking) return 0;
    const start = new Date(booking.startDate);
    const end = new Date(booking.endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleDownloadReceipt = () => {
    // In a real application, this would generate and download a PDF receipt
    alert('Receipt download functionality would be implemented here');
  };

  const handleShareBooking = () => {
    if (navigator.share) {
      navigator.share({
        title: 'DiabCar Booking Confirmation',
        text: `Booking confirmation for ${booking?.car.brand} ${booking?.car.model}`,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Booking link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Not Found</h1>
            <p className="text-gray-600 mb-6">
              {error || 'The booking you are looking for could not be found.'}
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-semibold"
            >
              Return to Home
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const StatusIcon = statusIcons[booking.status as keyof typeof statusIcons];
  const days = calculateDays();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Header */}
      <section className="bg-green-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <CheckCircle className="h-16 w-16 mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Booking Confirmed!</h1>
          <p className="text-xl opacity-90">
            Your reservation has been successfully created
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Booking Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <StatusIcon className="h-8 w-8 text-green-600" />
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Booking #{booking.id.slice(-8).toUpperCase()}
                </h2>
                <p className="text-gray-600">
                  Created on {new Date(booking.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[booking.status as keyof typeof statusColors]}`}>
                {booking.status}
              </span>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleDownloadReceipt}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Receipt
            </button>
            <button
              onClick={handleShareBooking}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Car Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Car className="h-5 w-5 mr-2" />
              Vehicle Details
            </h3>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                {booking.car.image && booking.car.imageType ? (
                  <img
                    src={`data:${booking.car.imageType};base64,${booking.car.image}`}
                    alt={booking.car.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <Car className="h-10 w-10 text-gray-400" />
                )}
              </div>
              <div>
                <h4 className="text-xl font-bold text-gray-900">
                  {booking.car.brand} {booking.car.model}
                </h4>
                <p className="text-gray-600">{booking.car.category}</p>
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                  <span>{booking.car.seats} seats</span>
                  <span>{booking.car.transmission}</span>
                  <span>{booking.car.fuelType}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Rental Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Rental Details
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Pickup Date:</span>
                <span className="font-medium">
                  {new Date(booking.startDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Return Date:</span>
                <span className="font-medium">
                  {new Date(booking.endDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{days} day{days !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pickup Location:</span>
                <span className="font-medium">
                  {locationNames[booking.pickupLocation as keyof typeof locationNames] || booking.pickupLocation}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Dropoff Location:</span>
                <span className="font-medium">
                  {locationNames[booking.dropoffLocation as keyof typeof locationNames] || booking.dropoffLocation}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Customer Information
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <User className="h-4 w-4 text-gray-400" />
                <span>{booking.user?.name || '—'}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-gray-400" />
                <span>{booking.user?.email || '—'}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{booking.user?.phone || '—'}</span>
              </div>
              <div className="flex items-center space-x-3">
                <CreditCard className="h-4 w-4 text-gray-400" />
                <span>Payment: Cash at pickup</span>
              </div>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Price Breakdown
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  Car rental ({days} day{days !== 1 ? 's' : ''})
                </span>
                <span className="font-medium">
                  MAD {booking.car.pricePerDay * days}
                </span>
              </div>
              
              {booking.additionalServices && booking.additionalServices.length > 0 && (
                <>
                  <div className="border-t pt-3">
                    <span className="text-gray-600 font-medium">Additional Services:</span>
                  </div>
                  {booking.additionalServices.map(serviceId => {
                    const service = additionalServices.find(s => s.id === serviceId);
                    return service ? (
                      <div key={serviceId} className="flex justify-between text-sm">
                        <span className="text-gray-600">{service.name}</span>
                        <span>MAD {service.price * days}</span>
                      </div>
                    ) : null;
                  })}
                </>
              )}
              
              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-green-600">MAD {booking.totalPrice}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Important Information */}
        <div className="bg-blue-50 rounded-lg p-6 mt-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Important Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h4 className="font-medium mb-2">Before Pickup:</h4>
              <ul className="space-y-1">
                <li>• Bring a valid driving license</li>
                <li>• Bring a credit card for security deposit</li>
                <li>• Arrive 15 minutes early for inspection</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">During Rental:</h4>
              <ul className="space-y-1">
                <li>• Keep all rental documents in the car</li>
                <li>• Contact us immediately for any issues</li>
                <li>• Follow traffic rules and regulations</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <Phone className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-medium text-gray-900">Call Us</h4>
              <p className="text-gray-600">
                <a href="tel:+212659775582" className="hover:text-blue-600 transition-colors">
                  +212 659-775582
                </a>
              </p>
            </div>
            <div>
              <Mail className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-medium text-gray-900">Email Us</h4>
              <p className="text-gray-600">
                <a href="mailto:Diabcar@gmail.com" className="hover:text-blue-600 transition-colors">
                  Diabcar@gmail.com
                </a>
              </p>
            </div>
            <div>
              <MapPin className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-medium text-gray-900">Visit Us</h4>
              <p className="text-gray-600">
                <a 
                  href="https://maps.app.goo.gl/MrkpPscuC2K9Fv4J8?g_st=iw" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition-colors"
                >
                  Casablanca, Morocco
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center mx-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}