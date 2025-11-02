import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DIAB CAR - Premium Car Rental Service',
  description: 'Rent premium cars with DIAB CAR. Easy booking, competitive prices, and excellent service.',
  keywords: 'car rental, premium cars, vehicle rental, car hire, DIAB CAR',
  authors: [{ name: 'DIAB CAR Team' }],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black relative overflow-x-hidden">
          {/* Animated background elements */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-diab-red/10 rounded-full blur-3xl animate-float"></div>
            <div className="absolute top-1/2 -left-40 w-60 h-60 bg-diab-silver/10 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
            <div className="absolute bottom-20 right-1/4 w-40 h-40 bg-diab-red/5 rounded-full blur-2xl animate-float" style={{animationDelay: '2s'}}></div>
          </div>
          
          {/* Main content */}
          <div className="relative z-10">
            {children}
          </div>
        </div>
      </body>
    </html>
  )
}
