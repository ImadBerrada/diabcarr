import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        car: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            image: true,
            imageType: true,
            pricePerDay: true,
            category: true,
            transmission: true,
            fuelType: true,
            seats: true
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

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Non-admin users can only see their own bookings
    if (!isAdmin(user) && booking.userId !== user.id) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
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
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { status, pickupLocation, dropoffLocation, specialRequests } = body;

    const { id } = await ctx.params;

    // Check if booking exists
    const existingBooking = await prisma.booking.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!existingBooking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Check permissions
    const canModify = isAdmin(user) || existingBooking.userId === user.id;
    if (!canModify) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Only admins can change status
    if (status && !isAdmin(user)) {
      return NextResponse.json(
        { error: 'Only admins can change booking status' },
        { status: 403 }
      );
    }

    // Users can only modify their own bookings if status is PENDING
    if (!isAdmin(user) && existingBooking.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Cannot modify confirmed or completed bookings' },
        { status: 400 }
      );
    }

    const AGENCY_LOCATION = "Diab Car's Agency";
    const booking = await prisma.booking.update({
      where: { id },
      data: {
        ...(status && { status }),
        pickupLocation: AGENCY_LOCATION,
        dropoffLocation: AGENCY_LOCATION,
        ...(specialRequests !== undefined && { specialRequests }),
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
      message: 'Booking updated successfully',
      booking,
    });
  } catch (error) {
    console.error('Update booking error:', error);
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
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await ctx.params;

    // Check if booking exists
    const existingBooking = await prisma.booking.findUnique({
      where: { id }
    });

    if (!existingBooking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Check permissions
    const canCancel = isAdmin(user) || existingBooking.userId === user.id;
    if (!canCancel) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Check if booking can be cancelled
    if (existingBooking.status === 'COMPLETED') {
      return NextResponse.json(
        { error: 'Cannot cancel completed booking' },
        { status: 400 }
      );
    }

    // Update status to CANCELLED instead of deleting
    const booking = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });

    return NextResponse.json({
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}