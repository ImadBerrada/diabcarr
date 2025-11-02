'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle, 
  AlertCircle,
  MessageSquare,
  Users,
  Headphones
} from 'lucide-react';

export default function ContactPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Thank you for your message! We will get back to you soon.');
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      } else {
        setError(data.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Contact form error:', error);
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      
      {/* Header */}
      <section className="relative bg-gradient-to-r from-diab-red via-red-600 to-diab-red text-white py-20 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-float"></div>
          <div className="absolute top-1/2 -left-10 w-24 h-24 bg-white/5 rounded-full blur-xl animate-float" style={{animationDelay: '1s'}}></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-slide-in-up">Contact Us</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto animate-fade-in" style={{animationDelay: '0.3s'}}>
            Get in touch with our team. We're here to help with all your car rental needs.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="glass-effect-dark rounded-2xl shadow-luxury p-8 animate-slide-in hover-lift">
            <div className="mb-8">
              <h2 className="text-3xl font-bold gradient-text-red mb-4">Send us a Message</h2>
              <p className="text-gray-300">
                Fill out the form below and we'll get back to you as soon as possible.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                    placeholder="Your full name"
                  />
                </div>
                <div className="group">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div className="group">
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">
                    Subject *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70"
                  >
                    <option value="">Select a subject</option>
                    <option value="booking-inquiry">Booking Inquiry</option>
                    <option value="existing-booking">Existing Booking</option>
                    <option value="pricing">Pricing Information</option>
                    <option value="fleet-inquiry">Fleet Inquiry</option>
                    <option value="technical-support">Technical Support</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="group">
                <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2 group-focus-within:text-diab-red transition-colors">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-diab-red focus:border-diab-red transition-all duration-300 hover:bg-gray-800/70 resize-none"
                  placeholder="Tell us how we can help you..."
                />
              </div>

              {success && (
                <div className="p-4 bg-green-900/20 border border-green-500/30 text-green-400 rounded-xl flex items-center animate-fade-in">
                  <CheckCircle className="h-5 w-5 mr-2 animate-bounce-subtle" />
                  {success}
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-900/20 border border-red-500/30 text-red-400 rounded-xl flex items-center animate-fade-in">
                  <AlertCircle className="h-5 w-5 mr-2 animate-bounce-subtle" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="group w-full bg-gradient-to-r from-diab-red to-red-600 hover:from-red-600 hover:to-diab-red text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-red hover:shadow-2xl transform hover:scale-105 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5 mr-2 group-hover:translate-x-1 transition-transform" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div className="space-y-8 animate-slide-in-right">
            {/* Contact Details */}
            <div className="glass-effect-dark rounded-2xl shadow-luxury p-8 hover-lift">
              <h2 className="text-3xl font-bold gradient-text-red mb-6">Get in Touch</h2>
              
              <div className="space-y-6">
                <div className="group flex items-start space-x-4 p-4 rounded-xl hover:bg-gray-800/30 transition-all duration-300">
                  <div className="bg-gradient-to-r from-diab-red to-red-600 p-3 rounded-xl group-hover:animate-bounce-subtle">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Address</h3>
                    <p className="text-gray-300">
                      <a 
                        href="https://maps.app.goo.gl/MrkpPscuC2K9Fv4J8?g_st=iw" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:text-diab-red transition-colors duration-300"
                      >
                        Casablanca, Morocco
                      </a>
                    </p>
                  </div>
                </div>

                <div className="group flex items-start space-x-4 p-4 rounded-xl hover:bg-gray-800/30 transition-all duration-300">
                  <div className="bg-gradient-to-r from-diab-red to-red-600 p-3 rounded-xl group-hover:animate-bounce-subtle">
                    <Phone className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Phone</h3>
                    <p className="text-gray-300">
                      <a 
                        href="tel:+212659775582" 
                        className="hover:text-diab-red transition-colors duration-300"
                      >
                        +212 659-775582
                      </a>
                    </p>
                  </div>
                </div>

                <div className="group flex items-start space-x-4 p-4 rounded-xl hover:bg-gray-800/30 transition-all duration-300">
                  <div className="bg-gradient-to-r from-diab-red to-red-600 p-3 rounded-xl group-hover:animate-bounce-subtle">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Email</h3>
                    <p className="text-gray-300">
                      <a 
                        href="mailto:Diabcar@gmail.com" 
                        className="hover:text-diab-red transition-colors duration-300"
                      >
                        Diabcar@gmail.com
                      </a>
                    </p>
                  </div>
                </div>

                <div className="group flex items-start space-x-4 p-4 rounded-xl hover:bg-gray-800/30 transition-all duration-300">
                  <div className="bg-gradient-to-r from-diab-red to-red-600 p-3 rounded-xl group-hover:animate-bounce-subtle">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">Business Hours</h3>
                    <div className="text-gray-300">
                      <p>Available 24/7</p>
                      <p>Open every day of the week</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Support Options */}
            <div className="glass-effect-dark rounded-2xl shadow-luxury p-8 hover-lift">
              <h2 className="text-3xl font-bold gradient-text-red mb-6">Support Options</h2>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="group border border-gray-600/50 rounded-xl p-4 hover:bg-gray-800/30 hover:border-diab-red/50 transition-all duration-300 hover-lift">
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="h-8 w-8 text-diab-red group-hover:animate-bounce-subtle" />
                    <div>
                      <h3 className="font-semibold text-white">Live Chat</h3>
                      <p className="text-sm text-gray-300">Chat with our support team in real-time</p>
                    </div>
                  </div>
                </div>

                <div className="group border border-gray-600/50 rounded-xl p-4 hover:bg-gray-800/30 hover:border-diab-red/50 transition-all duration-300 hover-lift">
                  <div className="flex items-center space-x-3">
                    <Headphones className="h-8 w-8 text-diab-red group-hover:animate-bounce-subtle" />
                    <div>
                      <h3 className="font-semibold text-white">Phone Support</h3>
                      <p className="text-sm text-gray-300">Speak directly with our customer service</p>
                    </div>
                  </div>
                </div>

                <div className="group border border-gray-600/50 rounded-xl p-4 hover:bg-gray-800/30 hover:border-diab-red/50 transition-all duration-300 hover-lift">
                  <div className="flex items-center space-x-3">
                    <Users className="h-8 w-8 text-diab-red group-hover:animate-bounce-subtle" />
                    <div>
                      <h3 className="font-semibold text-white">In-Person</h3>
                      <p className="text-sm text-gray-300">Visit our office for personalized assistance</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-gradient-to-r from-red-900/20 to-diab-red/20 border border-red-500/30 rounded-2xl p-6 animate-pulse-glow">
              <h3 className="text-lg font-semibold text-red-400 mb-2 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2 animate-bounce-subtle" />
                Emergency Contact
              </h3>
              <p className="text-red-300 text-sm mb-3">
                For urgent assistance outside business hours or emergency roadside support.
              </p>
              <a 
                href="tel:+212659775582" 
                className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-300 font-medium"
              >
                <Phone className="h-4 w-4 mr-2" />
                Call Emergency Line
              </a>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}