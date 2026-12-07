/**
 * Comprehensive security utilities:
 * - NoSQL injection prevention & recursive query sanitization
 * - XSS & HTML escaping
 * - Input sanitization & boundary enforcement
 * - Safe URL & email validation
 * - Header CRLF injection prevention
 * - Origin / CSRF verification
 */

/**
 * HTML character escape map to prevent XSS and HTML injection
 */
const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
};

/**
 * Escapes HTML characters in untrusted strings
 */
export function escapeHtml(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/[&<>"'`/]/g, (char) => HTML_ESCAPES[char] || char);
}

/**
 * Escapes characters for embedding safely inside JSON-LD or script contexts
 * (specifically prevents closing script tag breakouts `</script>`)
 */
export function escapeJsonLd<T>(data: T): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

export type SafeAny = string | number | boolean | null | undefined | unknown[] | Record<string, unknown>;
export type SafeInputRecord = Record<string, SafeAny>;

/**
 * Recursively sanitizes data to prevent MongoDB NoSQL operator injection.
 * Strips any object keys starting with '$' or containing '.' (which could inject operators).
 */
export function sanitizeNoSql<T = SafeInputRecord>(data: unknown): T {
  if (data === null || data === undefined) {
    return data as T;
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeNoSql(item)) as unknown as T;
  }

  if (typeof data === 'object') {
    // Preserve Date, RegExp, ObjectId, Buffer, etc.
    if (
      data instanceof Date ||
      data instanceof RegExp ||
      (typeof (data as { _bsontype?: string })._bsontype === 'string') ||
      (typeof (data as { constructor?: { isBuffer?: (b: unknown) => boolean } })?.constructor?.isBuffer === 'function' &&
        (data as { constructor: { isBuffer: (b: unknown) => boolean } }).constructor.isBuffer(data))
    ) {
      return data as T;
    }

    const cleanObj: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      // Disallow keys starting with '$' or containing '.'
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      cleanObj[key] = sanitizeNoSql(value);
    }
    return cleanObj as T;
  }

  return data as T;
}

/**
 * Sanitizes generic user string input:
 * - Removes null bytes (\0) and harmful control characters
 * - Trims whitespace
 * - Enforces max length boundary
 */
export function sanitizeString(val: unknown, maxLength = 2000): string {
  if (val === null || val === undefined) return '';
  const str = String(val)
    .replace(/\0/g, '') // remove null bytes
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // remove non-printable control chars except \t, \n, \r
    .trim();

  return str.length > maxLength ? str.slice(0, maxLength) : str;
}

/**
 * Strips carriage return and line feed characters to prevent CRLF / email header injection
 */
export function sanitizeHeader(str: unknown): string {
  if (!str) return '';
  return String(str).replace(/[\r\n\t]+/g, ' ').trim();
}

/**
 * Validates and sanitizes email addresses
 */
export function sanitizeEmail(email: unknown): string | null {
  if (!email || typeof email !== 'string') return null;
  const clean = sanitizeHeader(email).toLowerCase();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(clean) || clean.length > 254) {
    return null;
  }
  return clean;
}

/**
 * Sanitizes URLs to prevent javascript:, data:, and other malicious schemes
 */
export function sanitizeUrl(url: unknown): string {
  if (!url || typeof url !== 'string') return '';
  const clean = url.trim();

  // Allow relative paths starting with /
  if (clean.startsWith('/') && !clean.startsWith('//')) {
    return clean;
  }

  // Allow only http: and https: schemes
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

/**
 * Escapes regex special characters to prevent ReDoS (Regular Expression Denial of Service)
 */
export function escapeRegex(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Verifies Origin or Referer header on mutating requests (CSRF Defense-in-Depth)
 */
export function verifyCsrfOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return true;
  }

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const source = origin || referer;
  if (!source) return false;

  try {
    const appOrigin = process.env.APP_ORIGIN;
    const expectedOrigin = appOrigin
      ? new URL(appOrigin).origin
      : getRequestOrigin(request);
    return new URL(source).origin === expectedOrigin;
  } catch {
    return false;
  }
}

function getRequestOrigin(request: Request): string {
  if (process.env.TRUST_PROXY_HEADERS === 'true') {
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',').pop()?.trim();
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',').pop()?.trim();
    if (forwardedHost && (forwardedProto === 'http' || forwardedProto === 'https')) {
      return new URL(`${forwardedProto}://${forwardedHost}`).origin;
    }
  }
  return new URL(request.url).origin;
}
