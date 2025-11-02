import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const carId = searchParams.get('carId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let where: any = {};
    
    if (carId) {
      where.carId = carId;
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      where.OR = [
        {
          startDate: { lte: end },
          endDate: { gte: start }
        }
      ];
    }

    const priceRules = await prisma.priceRule.findMany({
      where,
      include: {
        car: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            pricePerDay: true
          }
        }
      },
      orderBy: { startDate: 'asc' }
    });

    return NextResponse.json({ priceRules });
  } catch (error) {
    console.error('Get price rules error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      carId,
      name,
      type,
      value,
      startDate,
      endDate,
      description
    } = body;

    // Validation
    if (!carId || !name || !type || value === undefined || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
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

    // Check if car exists
    const car = await prisma.car.findUnique({
      where: { id: carId }
    });

    if (!car) {
      return NextResponse.json(
        { error: 'Car not found' },
        { status: 404 }
      );
    }

    // Check for overlapping price rules
    const overlappingRules = await prisma.priceRule.findMany({
      where: {
        carId,
        OR: [
          {
            startDate: { lte: end },
            endDate: { gte: start }
          }
        ]
      }
    });

    if (overlappingRules.length > 0) {
      return NextResponse.json(
        { error: 'Price rule overlaps with existing rules' },
        { status: 400 }
      );
    }

    const priceRule = await prisma.priceRule.create({
      data: {
        carId,
        pricePerDay: parseFloat(value),
        startDate: start,
        endDate: end,
      },
      include: {
        car: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            pricePerDay: true
          }
        }
      }
    });

    return NextResponse.json({
      message: 'Price rule created successfully',
      priceRule,
    });
  } catch (error) {
    console.error('Create price rule error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}