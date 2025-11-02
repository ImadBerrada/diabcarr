'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings, Car, CalendarDays, Users, DollarSign, MessageCircle } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const saved = localStorage.getItem('adminSidebarCollapsed');
    if (saved) setCollapsed(saved === 'true');
  }, []);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('adminSidebarCollapsed', String(next));
      return next;
    });
  };

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: Settings },
    { href: '/admin/cars', label: 'Cars', icon: Car },
    { href: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/pricing', label: 'Pricing', icon: DollarSign },
    { href: '/admin/contact', label: 'Messages', icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#0f172a] via-[#111827] to-[#0f172a]">
      {/* Sidebar */}
      <aside
        className={`h-screen sticky top-0 transition-all duration-300 border-r border-white/10 backdrop-blur-lg bg-white/10 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between p-4">
          <Link href="/admin" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold">A</div>
            {!collapsed && (
              <span className="text-white font-black tracking-wide">Admin</span>
            )}
          </Link>
          <button
            aria-label="Toggle sidebar"
            className="text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10"
            onClick={toggleSidebar}
          >
            {/* Simple hamburger/chevron */}
            {collapsed ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            )}
          </button>
        </div>

        <nav className="px-2 py-2 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center ${collapsed ? 'justify-center' : ''} px-3 py-2 rounded-lg transition-all duration-200 group overflow-hidden border border-transparent hover:border-white/10 ${
                  active ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Icon className="w-5 h-5" />
                {!collapsed && (
                  <span className="ml-3 text-sm font-semibold tracking-wide">{label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <div className="p-4">{children}</div>
      </main>
    </div>
  );
}