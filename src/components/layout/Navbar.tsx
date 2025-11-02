'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Menu, X, User, LogOut, Settings } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/verify');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/fleet', label: 'Our Fleet' },
    { href: '/booking', label: 'Book Now' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <nav className="bg-white shadow-xl sticky top-0 z-50 border-b-2 border-diab-red">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="transform group-hover:scale-105 transition-transform duration-200">
                <Image 
                  src="/image.png" 
                  alt="DIAB CAR Logo" 
                  width={160} 
                  height={64} 
                  className="h-16 w-auto"
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative text-diab-gray hover:text-diab-red px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 group overflow-hidden"
              >
                <span className="relative z-10">{link.label}</span>
                <div className="absolute inset-0 bg-diab-silver-light opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg"></div>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-diab-red group-hover:w-full transition-all duration-300"></div>
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isLoading ? (
              <div className="animate-pulse bg-diab-silver h-8 w-20 rounded-lg"></div>
            ) : user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-diab-gray hover:text-diab-red px-4 py-2 rounded-lg text-sm font-semibold bg-diab-silver-light hover:bg-diab-silver transition-all duration-200">
                  <User className="h-4 w-4" />
                  <span>{user.name}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 border border-diab-silver">
                  <Link
                    href="/dashboard"
                    className="block px-4 py-3 text-sm text-diab-gray hover:text-diab-red hover:bg-diab-silver-light transition-all duration-200"
                  >
                    <Settings className="inline h-4 w-4 mr-3" />
                    Dashboard
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      className="block px-4 py-3 text-sm text-diab-gray hover:text-diab-red hover:bg-diab-silver-light transition-all duration-200"
                    >
                      <Settings className="inline h-4 w-4 mr-3" />
                      Admin Panel
                    </Link>
                  )}
                  <hr className="my-2 border-diab-silver" />
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-3 text-sm text-diab-gray hover:text-diab-red hover:bg-diab-silver-light transition-all duration-200"
                  >
                    <LogOut className="inline h-4 w-4 mr-3" />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/auth/login"
                  className="text-diab-gray hover:text-diab-red px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:bg-diab-silver-light"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-diab-gradient hover:shadow-lg text-white px-6 py-2 rounded-lg text-sm font-semibold transition-all duration-200 transform hover:scale-105 hover:shadow-diab-red/25"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-diab-gray hover:text-diab-red focus:outline-none p-2 rounded-lg hover:bg-diab-silver-light transition-all duration-200"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden animate-fade-in">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-diab-silver-light/50 backdrop-blur-sm">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-diab-gray hover:text-diab-red hover:bg-diab-silver-light block px-4 py-3 rounded-lg text-base font-semibold transition-all duration-200"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              
              {user ? (
                <div className="border-t border-diab-silver pt-4 pb-3">
                  <div className="flex items-center px-4">
                    <User className="h-6 w-6 text-diab-red" />
                    <div className="ml-3">
                      <div className="text-base font-semibold text-diab-black">{user.name}</div>
                      <div className="text-sm text-diab-gray">{user.email}</div>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1">
                    <Link
                      href="/dashboard"
                      className="block px-4 py-3 text-base font-semibold text-diab-gray hover:text-diab-red hover:bg-diab-silver-light rounded-lg transition-all duration-200"
                      onClick={() => setIsOpen(false)}
                    >
                      Dashboard
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        className="block px-4 py-3 text-base font-semibold text-diab-gray hover:text-diab-red hover:bg-diab-silver-light rounded-lg transition-all duration-200"
                        onClick={() => setIsOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsOpen(false);
                      }}
                      className="block w-full text-left px-4 py-3 text-base font-semibold text-diab-gray hover:text-diab-red hover:bg-diab-silver-light rounded-lg transition-all duration-200"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t border-diab-silver pt-4 pb-3 space-y-2">
                  <Link
                    href="/auth/login"
                    className="block px-4 py-3 text-base font-semibold text-diab-gray hover:text-diab-red hover:bg-diab-silver-light rounded-lg transition-all duration-200"
                    onClick={() => setIsOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/register"
                    className="block px-4 py-3 text-base font-semibold bg-diab-gradient text-white rounded-lg transition-all duration-200 hover:shadow-lg"
                    onClick={() => setIsOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}