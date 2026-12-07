/**
 * Server Environment Validation Helper
 */

export interface EnvValidationResult {
  isValid: boolean;
  warnings: string[];
  errors: string[];
}

export function validateEnvironment(): EnvValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  // Database
  if (!process.env.MONGODB_URI) {
    warnings.push('MONGODB_URI is not explicitly defined. Using default fallback: mongodb://127.0.0.1:27017/ikoniz-retouch');
  }

  // Security
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET must be set to a random value of at least 32 characters. Admin login will fail closed.');
  }

  if (Boolean(process.env.ADMIN_EMAIL) !== Boolean(process.env.ADMIN_PASSWORD)) {
    errors.push('Set both ADMIN_EMAIL and ADMIN_PASSWORD when preparing to seed an admin user.');
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length < 12) {
    errors.push('ADMIN_PASSWORD must contain at least 12 characters before seeding an admin user.');
  }

  // SMTP Settings
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    warnings.push('SMTP configuration incomplete. Lead notifications will be logged to server console without sending external email.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
