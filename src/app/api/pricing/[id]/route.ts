import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isAdmin } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const priceRule = await prisma.priceRule.findUnique({
      where: { id },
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

    if (!priceRule) {
      return NextResponse.json(
        { error: 'Price rule not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ priceRule });
  } catch (error) {
    console.error('Get price rule error:', error);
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
      type,
      value,
      startDate,
      endDate,
      description
    } = body;

    // Check if price rule exists
    const { id } = await ctx.params;
    const existingRule = await prisma.priceRule.findUnique({
      where: { id }
    });

    if (!existingRule) {
      return NextResponse.json(
        { error: 'Price rule not found' },
        { status: 404 }
      );
    }

    // Validate dates if provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (start >= end) {
        return NextResponse.json(
          { error: 'End date must be after start date' },
          { status: 400 }
        );
      }

      // Check for overlapping price rules (excluding current rule)
      const overlappingRules = await prisma.priceRule.findMany({
        where: {
          carId: existingRule.carId,
          id: { not: id },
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
    }

    const priceRule = await prisma.priceRule.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(value !== undefined && { value: parseFloat(value) }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(description !== undefined && { description }),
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
      message: 'Price rule updated successfully',
      priceRule,
    });
  } catch (error) {
    console.error('Update price rule error:', error);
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

    // Check if price rule exists
    const { id } = await ctx.params;
    const existingRule = await prisma.priceRule.findUnique({
      where: { id }
    });

    if (!existingRule) {
      return NextResponse.json(
        { error: 'Price rule not found' },
        { status: 404 }
      );
    }

    await prisma.priceRule.delete({
      where: { id }
    });

    return NextResponse.json({
      message: 'Price rule deleted successfully',
    });
  } catch (error) {
    console.error('Delete price rule error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}