import { NextResponse } from 'next/server';
import { getInquiriesCollection } from '@/lib/db/mongodb';
import { checkRateLimit, getClientIp, getRateLimitHeaders } from '@/lib/rateLimit';
import { sanitizeString, sanitizeEmail, sanitizeNoSql } from '@/lib/security';

export async function POST(request: Request) {
  // 1. Rate limiting: 10 inquiries per 10 minutes per IP
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`contact:${clientIp}`, 10, 10 * 60);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many submissions from your connection. Please wait ${rateLimitResult.resetSeconds} seconds before sending another message.`,
      },
      {
        status: 429,
        headers: getRateLimitHeaders(rateLimitResult),
      }
    );
  }

  try {
    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Record<string, unknown>;

    const rawName = body?.name;
    const rawEmail = body?.email;
    const rawPhone = body?.phone;
    const rawSubject = body?.subject;
    const rawMessage = body?.message;

    // Validate and sanitize Name
    const name = sanitizeString(rawName, 100);
    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Valid name is required (up to 100 characters).' },
        { status: 400, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    // Validate and sanitize Email
    const email = sanitizeEmail(rawEmail);
    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email format.' },
        { status: 400, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    // Validate and sanitize Message
    const message = sanitizeString(rawMessage, 5000);
    if (!message) {
      return NextResponse.json(
        { success: false, message: 'Message content is required (up to 5000 characters).' },
        { status: 400, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    const phone = sanitizeString(rawPhone, 50);
    const subject = sanitizeString(rawSubject, 150) || 'General Inquiry';

    try {
      const collection = await getInquiriesCollection();
      await collection.insertOne({
        fullName: name,
        email: email.toLowerCase(),
        phone,
        company: '',
        service: subject,
        type: 'contact',
        instructions: message,
        attachments: [],
        internalNotes: [],
        status: 'new',
        source: 'Contact Page Form',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (dbErr) {
      console.error('[Contact] MongoDB insert failed:', dbErr);
      return NextResponse.json(
        { success: false, message: 'Unable to save your message right now. Please try again shortly.' },
        { status: 503, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Message delivered successfully.',
      },
      { headers: getRateLimitHeaders(rateLimitResult) }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Submission failed';
    return NextResponse.json(
      { success: false, message: msg },
      { status: 500, headers: getRateLimitHeaders(rateLimitResult) }
    );
  }
}
