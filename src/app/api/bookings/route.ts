import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const carId = searchParams.get('carId');
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build where clause
    const where: any = {};
    
    // Non-admin users can only see their own bookings
    if (!isAdmin(user)) {
      where.userId = user.id;
    } else if (userId) {
      where.userId = userId;
    }
    
    if (status) where.status = status;
    if (carId) where.carId = carId;

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get bookings with pagination
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
        include: {
          car: {
            select: {
              id: true,
              name: true,
              brand: true,
              model: true,
              image: true,
              imageType: true,
              pricePerDay: true
            }
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          }
        }
      }),
      prisma.booking.count({ where })
    ]);

    return NextResponse.json({
      bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      carId,
      startDate,
      endDate,
      driverLicense,
      emergencyContact,
      specialRequests
    } = body;
    const AGENCY_LOCATION = "Diab Car's Agency";

    // Validation
    if (!carId || !startDate || !endDate || !driverLicense) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Normalize to date-only (start of local day) to avoid timezone issues
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    const today = new Date();
    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    if (startDay >= endDay) {
      return NextResponse.json(
        { error: 'End date must be after start date' },
        { status: 400 }
      );
    }

    if (startDay < todayDay) {
      return NextResponse.json(
        { error: 'Start date cannot be in the past' },
        { status: 400 }
      );
    }

    // Check car availability
    const car = await prisma.car.findUnique({
      where: { id: carId },
      include: {
        bookings: {
          where: {
            status: { in: ['PENDING', 'CONFIRMED'] },
            OR: [
              {
                startDate: { lte: end },
                endDate: { gte: start }
              }
            ]
          }
        },
        priceRules: {
          where: {
            startDate: { lte: end },
            endDate: { gte: start }
          }
        }
      }
    });

    if (!car || !car.available) {
      return NextResponse.json(
        { error: 'Car not available' },
        { status: 400 }
      );
    }

    const bookedQuantity = car.bookings.length;
    if (bookedQuantity >= car.quantity) {
      return NextResponse.json(
        { error: 'Car not available for selected dates' },
        { status: 400 }
      );
    }

    // Calculate pricing
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    let basePrice = car.pricePerDay * days;

    // Apply price rules if any
    let finalPrice = basePrice;
    if (car.priceRules.length > 0) {
      const applicableRule = car.priceRules[0]; // Use first matching rule
      // Use the pricePerDay from the rule instead of the car's base price
      finalPrice = applicableRule.pricePerDay * days;
    }

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        carId,
        startDate: start,
        endDate: end,
        totalPrice: finalPrice,
        pickupLocation: AGENCY_LOCATION,
        dropoffLocation: AGENCY_LOCATION,
        additionalNotes: specialRequests || null,
        status: 'PENDING',
      },
      include: {
        car: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            image: true,
            imageType: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    return NextResponse.json({
      message: 'Booking created successfully',
      booking,
    });
  } catch (error) {
    console.error('Create booking error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}