import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Get basic counts
    const [
      totalCars,
      totalUsers,
      totalBookings,
      activeBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      availableCars,
      totalRevenue,
      recentBookings
    ] = await Promise.all([
      // Total cars
      prisma.car.count(),
      
      // Total users (excluding admins)
      prisma.user.count({
        where: { role: 'USER' }
      }),
      
      // Total bookings
      prisma.booking.count(),
      
      // Active bookings (confirmed and ongoing)
      prisma.booking.count({
        where: {
          status: 'CONFIRMED',
          startDate: { lte: new Date() },
          endDate: { gte: new Date() }
        }
      }),
      
      // Pending bookings
      prisma.booking.count({
        where: { status: 'PENDING' }
      }),
      
      // Completed bookings
      prisma.booking.count({
        where: { status: 'COMPLETED' }
      }),
      
      // Cancelled bookings
      prisma.booking.count({
        where: { status: 'CANCELLED' }
      }),
      
      // Available cars
      prisma.car.count({
        where: { available: true }
      }),
      
      // Total revenue from completed bookings
      prisma.booking.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: startDate }
        },
        _sum: { totalPrice: true }
      }),
      
      // Recent bookings for activity feed
      prisma.booking.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { name: true, email: true }
          },
          car: {
            select: { name: true, brand: true, model: true }
          }
        }
      })
    ]);

    // Get booking trends (last 7 days)
    const bookingTrends = await Promise.all(
      Array.from({ length: 7 }, async (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const count = await prisma.booking.count({
          where: {
            createdAt: {
              gte: date,
              lt: nextDate
            }
          }
        });

        return {
          date: date.toISOString().split('T')[0],
          bookings: count
        };
      })
    );

    // Get revenue trends (last 30 days)
    const revenueTrends = await Promise.all(
      Array.from({ length: 30 }, async (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const revenue = await prisma.booking.aggregate({
          where: {
            status: 'COMPLETED',
            createdAt: {
              gte: date,
              lt: nextDate
            }
          },
          _sum: { totalPrice: true }
        });

        return {
          date: date.toISOString().split('T')[0],
          revenue: revenue._sum.totalPrice || 0
        };
      })
    );

    // Get popular cars
    const popularCars = await prisma.car.findMany({
      include: {
        _count: {
          select: { bookings: true }
        }
      },
      orderBy: {
        bookings: {
          _count: 'desc'
        }
      },
      take: 5
    });

    // Get car category distribution
    const categoryStats = await prisma.car.groupBy({
      by: ['category'],
      _count: { category: true },
      _avg: { pricePerDay: true }
    });

    // Calculate utilization rate
    const utilizationRate = totalCars > 0 ? 
      ((totalCars - availableCars) / totalCars * 100) : 0;

    return NextResponse.json({
      overview: {
        totalCars,
        totalUsers,
        totalBookings,
        activeBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        availableCars,
        totalRevenue: totalRevenue._sum.totalPrice || 0,
        utilizationRate: Math.round(utilizationRate * 100) / 100
      },
      trends: {
        bookings: bookingTrends.reverse(),
        revenue: revenueTrends.reverse()
      },
      popularCars: popularCars.map((car: any) => ({
        id: car.id,
        name: car.name,
        brand: car.brand,
        model: car.model,
        bookingCount: car._count.bookings,
        pricePerDay: car.pricePerDay
      })),
      categoryStats: categoryStats.map((stat: any) => ({
        category: stat.category,
        count: stat._count.category,
        avgPrice: Math.round((stat._avg.pricePerDay || 0) * 100) / 100
      })),
      recentActivity: recentBookings.map((booking: any) => ({
        id: booking.id,
        type: 'booking',
        status: booking.status,
        user: booking.user.name,
        car: `${booking.car.brand} ${booking.car.model}`,
        amount: booking.totalPrice,
        createdAt: booking.createdAt
      }))
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}