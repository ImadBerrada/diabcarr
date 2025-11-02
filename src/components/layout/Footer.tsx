import Link from 'next/link';
import Image from 'next/image';
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-diab-red/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/2 right-10 w-32 h-32 bg-diab-silver/10 rounded-full blur-2xl animate-float" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute bottom-10 left-1/3 w-24 h-24 bg-diab-red/5 rounded-full blur-xl animate-float" style={{animationDelay: '3s'}}></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4 animate-slide-in">
            <div className="flex items-center space-x-2">
              <Image 
                src="/image.png" 
                alt="DIAB CAR Logo" 
                width={160} 
                height={64} 
                className="h-16 w-auto hover:scale-105 transition-transform duration-300"
              />
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              Premium car rental service offering the best vehicles with exceptional customer service. 
              Your journey starts with us.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.facebook.com/share/1MDNfYCYTJ/?mibextid=wwXIfr" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group p-2 bg-gray-800/50 rounded-full text-gray-400 hover:text-white hover:bg-diab-red/20 transition-all duration-300 hover:scale-110 hover:shadow-glow-red"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5 group-hover:animate-bounce-subtle" />
              </a>
              <a 
                href="https://www.instagram.com/diabcar_rent_car_casablanca?igsh=MThyazBqd2RkdzhwZA==" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group p-2 bg-gray-800/50 rounded-full text-gray-400 hover:text-white hover:bg-diab-red/20 transition-all duration-300 hover:scale-110 hover:shadow-glow-red"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5 group-hover:animate-bounce-subtle" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4 animate-slide-in" style={{animationDelay: '0.2s'}}>
            <h3 className="text-lg font-semibold gradient-text-red">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="group text-gray-300 hover:text-white transition-all duration-300 text-sm flex items-center">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-diab-red transition-all duration-300 mr-0 group-hover:mr-2"></span>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/fleet" className="group text-gray-300 hover:text-white transition-all duration-300 text-sm flex items-center">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-diab-red transition-all duration-300 mr-0 group-hover:mr-2"></span>
                  Our Fleet
                </Link>
              </li>
              <li>
                <Link href="/booking" className="group text-gray-300 hover:text-white transition-all duration-300 text-sm flex items-center">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-diab-red transition-all duration-300 mr-0 group-hover:mr-2"></span>
                  Book Now
                </Link>
              </li>
              <li>
                <Link href="/contact" className="group text-gray-300 hover:text-white transition-all duration-300 text-sm flex items-center">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-diab-red transition-all duration-300 mr-0 group-hover:mr-2"></span>
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="group text-gray-300 hover:text-white transition-all duration-300 text-sm flex items-center">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-diab-red transition-all duration-300 mr-0 group-hover:mr-2"></span>
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4 animate-slide-in" style={{animationDelay: '0.4s'}}>
            <h3 className="text-lg font-semibold gradient-text-red">Services</h3>
            <ul className="space-y-3">
              <li className="group">
                <span className="text-gray-300 text-sm group-hover:text-white transition-colors duration-300 flex items-center">
                  <span className="w-1 h-1 bg-diab-red rounded-full mr-2 group-hover:animate-pulse-glow"></span>
                  Economy Cars
                </span>
              </li>
              <li className="group">
                <span className="text-gray-300 text-sm group-hover:text-white transition-colors duration-300 flex items-center">
                  <span className="w-1 h-1 bg-diab-red rounded-full mr-2 group-hover:animate-pulse-glow"></span>
                  Luxury Vehicles
                </span>
              </li>
              <li className="group">
                <span className="text-gray-300 text-sm group-hover:text-white transition-colors duration-300 flex items-center">
                  <span className="w-1 h-1 bg-diab-red rounded-full mr-2 group-hover:animate-pulse-glow"></span>
                  SUVs & Trucks
                </span>
              </li>
              <li className="group">
                <span className="text-gray-300 text-sm group-hover:text-white transition-colors duration-300 flex items-center">
                  <span className="w-1 h-1 bg-diab-red rounded-full mr-2 group-hover:animate-pulse-glow"></span>
                  Long-term Rentals
                </span>
              </li>
              <li className="group">
                <span className="text-gray-300 text-sm group-hover:text-white transition-colors duration-300 flex items-center">
                  <span className="w-1 h-1 bg-diab-red rounded-full mr-2 group-hover:animate-pulse-glow"></span>
                  Corporate Solutions
                </span>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4 animate-slide-in" style={{animationDelay: '0.6s'}}>
            <h3 className="text-lg font-semibold gradient-text-red">Contact Info</h3>
            <div className="space-y-4">
              <div className="group flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-800/30 transition-all duration-300">
                <div className="p-2 bg-diab-red/20 rounded-full group-hover:bg-diab-red/30 transition-colors duration-300">
                  <MapPin className="h-4 w-4 text-diab-red group-hover:animate-bounce-subtle" />
                </div>
                <a 
                  href="https://maps.app.goo.gl/MrkpPscuC2K9Fv4J8?g_st=iw" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-gray-300 text-sm hover:text-white transition-colors duration-300"
                >
                  Casablanca, Morocco
                </a>
              </div>
              <div className="group flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-800/30 transition-all duration-300">
                <div className="p-2 bg-diab-red/20 rounded-full group-hover:bg-diab-red/30 transition-colors duration-300">
                  <Phone className="h-4 w-4 text-diab-red group-hover:animate-bounce-subtle" />
                </div>
                <a 
                  href="tel:+212659775582" 
                  className="text-gray-300 text-sm hover:text-white transition-colors duration-300"
                >
                  +212 659-775582
                </a>
              </div>
              <div className="group flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-800/30 transition-all duration-300">
                <div className="p-2 bg-diab-red/20 rounded-full group-hover:bg-diab-red/30 transition-colors duration-300">
                  <Mail className="h-4 w-4 text-diab-red group-hover:animate-bounce-subtle" />
                </div>
                <a 
                  href="mailto:Diabcar@gmail.com" 
                  className="text-gray-300 text-sm hover:text-white transition-colors duration-300"
                >
                  Diabcar@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700/50 mt-12 pt-8 animate-fade-in" style={{animationDelay: '0.8s'}}>
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {currentYear} <span className="gradient-text-red font-semibold">DIAB CAR</span>. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link href="/privacy" className="group text-gray-400 hover:text-white text-sm transition-all duration-300 relative">
                Privacy Policy
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-diab-red group-hover:w-full transition-all duration-300"></span>
              </Link>
              <Link href="/terms" className="group text-gray-400 hover:text-white text-sm transition-all duration-300 relative">
                Terms of Service
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-diab-red group-hover:w-full transition-all duration-300"></span>
              </Link>
              <Link href="/cookies" className="group text-gray-400 hover:text-white text-sm transition-all duration-300 relative">
                Cookie Policy
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-diab-red group-hover:w-full transition-all duration-300"></span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}