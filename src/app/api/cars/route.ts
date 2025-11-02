import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const transmission = searchParams.get('transmission');
    const fuelType = searchParams.get('fuelType');
    const minSeats = searchParams.get('minSeats');
    const maxSeats = searchParams.get('maxSeats');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const available = searchParams.get('available');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build where clause
    const where: any = {};
    
    if (category) where.category = category;
    if (transmission) where.transmission = transmission;
    if (fuelType) where.fuelType = fuelType;
    if (available !== null) where.available = available === 'true';
    
    if (minSeats || maxSeats) {
      where.seats = {};
      if (minSeats) where.seats.gte = parseInt(minSeats);
      if (maxSeats) where.seats.lte = parseInt(maxSeats);
    }
    
    if (minPrice || maxPrice) {
      where.pricePerDay = {};
      if (minPrice) where.pricePerDay.gte = parseFloat(minPrice);
      if (maxPrice) where.pricePerDay.lte = parseFloat(maxPrice);
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get cars with pagination
    const [cars, total] = await Promise.all([
      prisma.car.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip: offset,
        take: limit,
        include: {
          _count: {
            select: { bookings: true }
          }
        }
      }),
      prisma.car.count({ where })
    ]);

    return NextResponse.json({
      cars,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get cars error:', error);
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
      name,
      brand,
      model,
      year,
      category,
      transmission,
      fuelType,
      seats,
      pricePerDay,
      quantity,
      image,
      imageType,
      imageName,
      description,
      features,
      available
    } = body;

    // Validation
    if (!name || !brand || !model || !year || !category || !transmission || !fuelType || !seats || !pricePerDay) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const car = await prisma.car.create({
      data: {
        name,
        brand,
        model,
        year: parseInt(year),
        category,
        transmission,
        fuelType,
        seats: parseInt(seats),
        pricePerDay: parseFloat(pricePerDay),
        quantity: quantity ? parseInt(quantity) : 1,
        image: image || null,
        imageType: imageType || null,
        imageName: imageName || null,
        description: description || null,
        features: features || [],
        available: available !== false,
      },
    });

    return NextResponse.json({
      message: 'Car created successfully',
      car,
    });
  } catch (error) {
    console.error('Create car error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}