import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const car = await prisma.car.findUnique({
      where: { id },
      include: {
        bookings: {
          where: {
            status: { in: ['PENDING', 'CONFIRMED'] }
          },
          select: {
            startDate: true,
            endDate: true,
            status: true
          }
        },
        priceRules: {
          orderBy: { startDate: 'asc' }
        },
        _count: {
          select: { bookings: true }
        }
      }
    });

    if (!car) {
      return NextResponse.json(
        { error: 'Car not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ car });
  } catch (error) {
    console.error('Get car error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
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

    // Check if car exists
    const { id } = await ctx.params;
    const existingCar = await prisma.car.findUnique({
      where: { id }
    });

    if (!existingCar) {
      return NextResponse.json(
        { error: 'Car not found' },
        { status: 404 }
      );
    }

    const car = await prisma.car.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(brand && { brand }),
        ...(model && { model }),
        ...(year && { year: parseInt(year) }),
        ...(category && { category }),
        ...(transmission && { transmission }),
        ...(fuelType && { fuelType }),
        ...(seats && { seats: parseInt(seats) }),
        ...(pricePerDay && { pricePerDay: parseFloat(pricePerDay) }),
        ...(quantity && { quantity: parseInt(quantity) }),
        ...(image !== undefined && { image }),
        ...(imageType !== undefined && { imageType }),
        ...(imageName !== undefined && { imageName }),
        ...(description !== undefined && { description }),
        ...(features && { features }),
        ...(available !== undefined && { available }),
      },
    });

    return NextResponse.json({
      message: 'Car updated successfully',
      car,
    });
  } catch (error) {
    console.error('Update car error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user || !isAdmin(user)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Check if car exists
    const { id } = await ctx.params;
    const existingCar = await prisma.car.findUnique({
      where: { id },
      include: {
        bookings: {
          where: {
            status: { in: ['PENDING', 'CONFIRMED'] }
          }
        }
      }
    });

    if (!existingCar) {
      return NextResponse.json(
        { error: 'Car not found' },
        { status: 404 }
      );
    }

    // Check if car has active bookings
    if (existingCar.bookings.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete car with active bookings' },
        { status: 400 }
      );
    }

    await prisma.car.delete({
      where: { id }
    });

    return NextResponse.json({
      message: 'Car deleted successfully',
    });
  } catch (error) {
    console.error('Delete car error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}