import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { prisma } from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

/**
 * Hash password using bcrypt
 */
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

/**
 * Verify password against hash
 */
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Generate JWT token
 */
export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
};

/**
 * Extract token from request headers
 */
export const getTokenFromRequest = (request: NextRequest): string | null => {
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  // Also check cookies
  const tokenCookie = request.cookies.get('auth-token');
  return tokenCookie?.value || null;
};

/**
 * Get current user from request
 */
export const getCurrentUser = async (request: NextRequest) => {
  const token = getTokenFromRequest(request);
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  } catch (error) {
    return null;
  }
};

/**
 * Check if user has admin role
 */
export const isAdmin = (user: any): boolean => {
  return user?.role === 'ADMIN';
};

/**
 * Generate password reset token
 */
export const generateResetToken = (email: string): string => {
  return jwt.sign({ email, type: 'reset' }, JWT_SECRET, { expiresIn: '1h' });
};

/**
 * Verify password reset token
 */
export const verifyResetToken = (token: string): { email: string } | null => {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    if (payload.type === 'reset') {
      return { email: payload.email };
    }
    return null;
  } catch (error) {
    return null;
  }
};