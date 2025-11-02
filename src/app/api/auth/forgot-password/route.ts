import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateResetToken, verifyResetToken, hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, token, newPassword } = body;

    // If only email is provided, generate reset token
    if (email && !token && !newPassword) {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if email exists or not for security
        return NextResponse.json({
          message: 'If the email exists, a reset link has been sent',
        });
      }

      const resetToken = generateResetToken(email);

      // In a real application, you would send this token via email
      // For now, we'll return it in the response (remove this in production)
      return NextResponse.json({
        message: 'Password reset token generated',
        resetToken, // Remove this in production
      });
    }

    // If token and newPassword are provided, reset the password
    if (token && newPassword) {
      const payload = verifyResetToken(token);
      if (!payload) {
        return NextResponse.json(
          { error: 'Invalid or expired reset token' },
          { status: 400 }
        );
      }

      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Password must be at least 6 characters long' },
          { status: 400 }
        );
      }

      const hashedPassword = await hashPassword(newPassword);
      await prisma.user.update({
        where: { email: payload.email },
        data: { password: hashedPassword },
      });

      return NextResponse.json({
        message: 'Password reset successfully',
      });
    }

    return NextResponse.json(
      { error: 'Invalid request parameters' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}