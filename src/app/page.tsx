'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  Car, 
  Shield, 
  Clock, 
  Star, 
  ArrowRight, 
  CheckCircle,
  Users,
  MapPin,
  Calendar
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
}

export default function HomePage() {
  const [featuredCars, setFeaturedCars] = useState<Car[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedCars();
  }, []);

  const fetchFeaturedCars = async () => {
    try {
      const response = await fetch('/api/cars?limit=6&sortBy=createdAt&sortOrder=desc');
      if (response.ok) {
        const data = await response.json();
        setFeaturedCars(data.cars);
      }
    } catch (error) {
      console.error('Failed to fetch featured cars:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Car className="h-8 w-8 text-diab-red" />,
      title: "Premium Fleet",
      description: "Choose from our extensive collection of well-maintained, premium vehicles."
    },
    {
      icon: <Shield className="h-8 w-8 text-diab-red" />,
      title: "Fully Insured",
      description: "All our vehicles come with comprehensive insurance coverage for your peace of mind."
    },
    {
      icon: <Clock className="h-8 w-8 text-diab-red" />,
      title: "24/7 Support",
      description: "Round-the-clock customer support to assist you whenever you need help."
    },
    {
      icon: <Star className="h-8 w-8 text-diab-red" />,
      title: "Best Prices",
      description: "Competitive pricing with no hidden fees. Get the best value for your money."
    }
  ];

  const stats = [
    { number: "10,000+", label: "Happy Customers" },
    { number: "500+", label: "Premium Cars" },
    { number: "50+", label: "Locations" },
    { number: "24/7", label: "Customer Support" }
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-diab-black via-gray-900 to-diab-black text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-diab-red/10 to-transparent"></div>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center animate-fadeIn">
            <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight">
              <span className="bg-gradient-to-r from-white to-diab-silver bg-clip-text text-transparent">
                Premium Car Rental
              </span>
              <span className="block text-diab-red animate-pulse-glow">Made Simple</span>
            </h1>
            <p className="text-xl md:text-2xl mb-12 text-diab-silver max-w-4xl mx-auto leading-relaxed">
              Experience luxury and comfort with our premium fleet. Book your perfect ride today 
              and enjoy hassle-free car rental service with DIAB CAR.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center animate-slideIn">
              <Link
                href="/booking"
                className="group bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-10 py-5 rounded-xl text-lg font-bold transition-all duration-300 inline-flex items-center justify-center shadow-2xl hover:shadow-diab-red/25 transform hover:scale-105"
              >
                Book Now
                <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/fleet"
                className="group border-2 border-diab-silver text-diab-silver hover:bg-diab-silver hover:text-diab-black px-10 py-5 rounded-xl text-lg font-bold transition-all duration-300 inline-flex items-center justify-center backdrop-blur-sm transform hover:scale-105"
              >
                View Fleet
                <Car className="ml-3 h-6 w-6 group-hover:rotate-12 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Quick Booking Form */}
      <section className="bg-white shadow-2xl -mt-16 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-diab-silver/20">
            <h2 className="text-3xl font-bold text-diab-black mb-8 text-center">
              <span className="bg-gradient-to-r from-diab-red to-red-600 bg-clip-text text-transparent">
                Quick Booking
              </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="group">
                <label className="block text-sm font-bold text-diab-black mb-3">
                  <MapPin className="inline h-5 w-5 mr-2 text-diab-red" />
                  Pickup & Return Location
                </label>
                <input
                  type="text"
                  value={"Diab Car's Agency"}
                  readOnly
                  className="w-full px-4 py-3 border-2 border-diab-silver/30 rounded-xl bg-gray-100 cursor-not-allowed"
                />
              </div>
              <div className="group">
                <label className="block text-sm font-bold text-diab-black mb-3">
                  <Calendar className="inline h-5 w-5 mr-2 text-diab-red" />
                  Pickup Date
                </label>
                <input
                  type="date"
                  className="w-full px-4 py-3 border-2 border-diab-silver/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:border-diab-red/50"
                />
              </div>
              <div className="group">
                <label className="block text-sm font-bold text-diab-black mb-3">
                  <Calendar className="inline h-5 w-5 mr-2 text-diab-red" />
                  Return Date
                </label>
                <input
                  type="date"
                  className="w-full px-4 py-3 border-2 border-diab-silver/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:border-diab-red/50"
                />
              </div>
              <div className="flex items-end">
                <Link
                  href="/booking"
                  className="w-full bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 text-center shadow-lg hover:shadow-diab-red/25 transform hover:scale-105"
                >
                  Search Cars
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fadeIn">
            <h2 className="text-4xl md:text-5xl font-bold text-diab-black mb-6">
              Why Choose <span className="text-diab-red">DIAB CAR</span>?
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              We provide exceptional car rental services with a focus on quality, 
              reliability, and customer satisfaction that exceeds expectations.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group text-center p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-diab-silver/10 hover:border-diab-red/20 transform hover:-translate-y-2 animate-slideIn" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="flex justify-center mb-6 p-4 bg-gradient-to-br from-diab-red/10 to-red-100 rounded-2xl group-hover:from-diab-red/20 group-hover:to-red-200 transition-all duration-300">
                  <div className="transform group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-diab-black mb-4 group-hover:text-diab-red transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Vehicles
            </h2>
            <p className="text-xl text-gray-600">
              Discover our most popular and premium vehicles
            </p>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCars.map((car, index) => (
                <div key={car.id} className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 border border-diab-silver/10 hover:border-diab-red/20 transform hover:-translate-y-2 animate-slideIn" style={{animationDelay: `${index * 0.1}s`}}>
                  <div className="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                    {car.image && car.imageType ? (
                      <img
                        src={`data:${car.imageType};base64,${car.image}`}
                        alt={car.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <Car className="h-20 w-20 text-gray-400 group-hover:text-diab-red transition-colors duration-300" />
                    )}
                    <div className="absolute top-4 right-4 bg-diab-red text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                      Featured
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-diab-black mb-3 group-hover:text-diab-red transition-colors duration-300">
                      {car.brand} {car.model}
                    </h3>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full font-medium">
                        {car.category}
                      </span>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <Users className="h-4 w-4 text-diab-red" />
                        <span className="font-medium">{car.seats} seats</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-3xl font-bold text-diab-red">
                          MAD {car.pricePerDay}
                        </span>
                        <span className="text-gray-500 text-lg">/day</span>
                      </div>
                      <Link
                        href={`/booking?carId=${car.id}`}
                        className="bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-diab-red/25 transform hover:scale-105"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="text-center mt-16">
            <Link
              href="/fleet"
              className="group bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-10 py-4 rounded-xl text-lg font-bold transition-all duration-300 inline-flex items-center shadow-2xl hover:shadow-diab-red/25 transform hover:scale-105"
            >
              View All Cars
              <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-br from-diab-black via-gray-900 to-diab-black text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-diab-red/5 to-transparent"></div>
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group animate-fadeIn" style={{animationDelay: `${index * 0.2}s`}}>
                <div className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white to-diab-silver bg-clip-text text-transparent group-hover:from-diab-red group-hover:to-red-400 transition-all duration-500">
                  {stat.number}
                </div>
                <div className="text-diab-silver text-lg font-medium group-hover:text-white transition-colors duration-300">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fadeIn">
            <h2 className="text-4xl md:text-5xl font-bold text-diab-black mb-6">
              Ready to Hit the <span className="text-diab-red">Road</span>?
            </h2>
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Join thousands of satisfied customers who trust DIAB CAR for their transportation needs. 
              Book your perfect ride today and experience premium car rental service!
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center animate-slideIn">
              <Link
                href="/booking"
                className="group bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white px-10 py-5 rounded-xl text-lg font-bold transition-all duration-300 inline-flex items-center justify-center shadow-2xl hover:shadow-diab-red/25 transform hover:scale-105"
              >
                Start Booking
                <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="group border-2 border-diab-red text-diab-red hover:bg-diab-red hover:text-white px-10 py-5 rounded-xl text-lg font-bold transition-all duration-300 inline-flex items-center justify-center transform hover:scale-105"
              >
                Contact Us
                <Users className="ml-3 h-6 w-6 group-hover:rotate-12 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
