import bcrypt from 'bcryptjs';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { connectDB } from '@/lib/db/mongodb';
import { verifyCsrfOrigin } from '@/lib/security';

export const ADMIN_SESSION_TTL_SECONDS = 12 * 60 * 60;
const JWT_EXPIRES_IN: SignOptions['expiresIn'] = '12h';
const SALT_ROUNDS = 12;
const COMPROMISED_JWT_SECRETS = new Set([
  'ikoniz_secure_default_secret_key_change_in_production',
  'ikoniz_super_secret_jwt_random_key_2026',
  'replace_this_with_a_64_char_cryptographically_secure_random_string_2026',
]);
const KNOWN_INSECURE_ADMIN_PASSWORDS = new Set([
  'admin123',
  'ReplaceWithAStrongAdminPassword2026!',
]);

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || COMPROMISED_JWT_SECRETS.has(secret)) {
    throw new Error('JWT_SECRET must be a non-default random value of at least 32 characters.');
  }
  return secret;
}

export function isAcceptableAdminPassword(password: string): boolean {
  return password.length >= 12 && !KNOWN_INSECURE_ADMIN_PASSWORDS.has(password);
}

export function isJwtSecretConfigured(): boolean {
  try {
    getJwtSecret();
    return true;
  } catch {
    return false;
  }
}

export interface TokenPayload extends JwtPayload {
  userId?: string;
  email?: string;
  role?: string;
  jti?: string;
}

interface AdminSessionDocument {
  _id: string;
  email: string;
  createdAt: Date;
  expiresAt: Date;
}

export async function createAdminSession(
  sessionId: string,
  email: string,
  expiresAt: Date
): Promise<void> {
  const database = await connectDB();
  await database.collection<AdminSessionDocument>('admin_sessions').insertOne({
    _id: sessionId,
    email,
    createdAt: new Date(),
    expiresAt,
  });
}

export async function revokeAdminSession(sessionId: string): Promise<void> {
  const database = await connectDB();
  await database.collection<AdminSessionDocument>('admin_sessions').deleteOne({ _id: sessionId });
}

export async function revokeAdminSessionsForEmail(email: string): Promise<void> {
  const database = await connectDB();
  await database.collection<AdminSessionDocument>('admin_sessions').deleteMany({ email });
}

/**
 * Securely hashes a plain text password using bcrypt (salt rounds = 12)
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a valid non-empty string');
  }
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

/**
 * Compares a plain text password with a hashed password
 */
export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  if (!password || !hashedPassword) return false;
  try {
    return await bcrypt.compare(password, hashedPassword);
  } catch {
    return false;
  }
}

/**
 * Generates a signed JWT token
 */
export function signToken(payload: object, expiresIn: SignOptions['expiresIn'] = JWT_EXPIRES_IN): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn,
    algorithm: 'HS256',
  });
}

/**
 * Verifies and decodes a JWT token safely
 */
export function verifyToken<T = TokenPayload>(token: string): T | null {
  if (!token || typeof token !== 'string') return null;
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    return decoded as T;
  } catch {
    return null;
  }
}

/**
 * Extracts JWT token from Authorization header or cookies
 */
export function getAuthTokenFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }

  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    const cookies = cookieHeader.split(';');
    for (const cookie of cookies) {
      const [key, val] = cookie.trim().split('=');
      if (key === 'token' || key === 'adminToken') {
        try {
          return decodeURIComponent(val);
        } catch {
          return null;
        }
      }
    }
  }

  return null;
}

/**
 * Middleware helper to authenticate requests
 */
export async function verifyAuth(request: Request): Promise<TokenPayload | null> {
  const token = getAuthTokenFromRequest(request);
  if (!token) return null;
  const payload = verifyToken<TokenPayload>(token);
  if (!payload?.jti || !payload.email || payload.role !== 'admin') return null;

  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ') && !verifyCsrfOrigin(request)) return null;

  try {
    const database = await connectDB();
    const session = await database
      .collection<AdminSessionDocument>('admin_sessions')
      .findOne({
        _id: payload.jti,
        email: payload.email,
        expiresAt: { $gt: new Date() },
      });
    return session ? payload : null;
  } catch (error) {
    console.error('[Auth] Could not validate admin session:', error);
    return null;
  }
}
