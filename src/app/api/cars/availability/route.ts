import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const carId = searchParams.get('carId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      return NextResponse.json(
        { error: 'End date must be after start date' },
        { status: 400 }
      );
    }

    // If carId is provided, check specific car availability
    if (carId) {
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
          }
        }
      });

      if (!car) {
        return NextResponse.json(
          { error: 'Car not found' },
          { status: 404 }
        );
      }

      const bookedQuantity = car.bookings.length;
      const availableQuantity = Math.max(0, car.quantity - bookedQuantity);

      return NextResponse.json({
        carId: car.id,
        available: availableQuantity > 0 && car.available,
        availableQuantity,
        totalQuantity: car.quantity,
        bookedQuantity
      });
    }

    // Get availability for all cars
    const cars = await prisma.car.findMany({
      where: { available: true },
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
        }
      }
    });

    const availability = cars.map((car: any) => {
      const bookedQuantity = car.bookings.length;
      const availableQuantity = Math.max(0, car.quantity - bookedQuantity);

      return {
        carId: car.id,
        name: car.name,
        brand: car.brand,
        model: car.model,
        available: availableQuantity > 0,
        availableQuantity,
        totalQuantity: car.quantity,
        bookedQuantity,
        pricePerDay: car.pricePerDay
      };
    });

    return NextResponse.json({
      startDate,
      endDate,
      availability: availability.filter((car: any) => car.available)
    });
  } catch (error) {
    console.error('Check availability error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}