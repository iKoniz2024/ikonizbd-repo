import { NextResponse } from 'next/server';
import { getInquiriesCollection } from '@/lib/db/mongodb';
import nodemailer from 'nodemailer';
import { checkRateLimit, getClientIp, getRateLimitHeaders } from '@/lib/rateLimit';
import {
  sanitizeString,
  sanitizeEmail,
  sanitizeUrl,
  sanitizeHeader,
  escapeHtml,
  sanitizeNoSql,
} from '@/lib/security';

export async function POST(request: Request) {
  // 1. Rate limiting: 10 quote/trial submissions per 10 minutes per IP
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`quote:${clientIp}`, 10, 10 * 60);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many requests from your connection. Please wait ${rateLimitResult.resetSeconds} seconds before submitting again.`,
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

    // Sanitize and validate inputs
    const fullName = sanitizeString(body?.fullName, 100);
    if (!fullName) {
      return NextResponse.json(
        { success: false, message: 'Customer name is required (up to 100 characters).' },
        { status: 400, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    const email = sanitizeEmail(body?.email);
    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Valid email address format is required.' },
        { status: 400, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    const phone = sanitizeString(body?.phone, 50);
    const company = sanitizeString(body?.company, 100);
    const service = sanitizeString(body?.service, 100) || 'Digital Solutions & Services';
    const rawImageCount = sanitizeString(body?.imageCount, 50) || '1-10';
    const turnaroundTime = sanitizeString(body?.turnaroundTime, 100) || '24 Hours (Standard)';
    const instructions = sanitizeString(body?.instructions, 5000);
    const rawDriveLink = body?.driveLink ? String(body.driveLink).trim() : '';
    const safeDriveLink = rawDriveLink ? sanitizeUrl(rawDriveLink) : '';
    if (rawDriveLink && !safeDriveLink) {
      return NextResponse.json(
        { success: false, message: 'Invalid or unsupported link URL. Only HTTP and HTTPS links are allowed.' },
        { status: 400, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }
    const source = sanitizeString(body?.source, 100) || 'Website Form';

    // Parse estimated count safely
    let estimatedCount = 1;
    if (rawImageCount.includes('-')) {
      const [minStr] = rawImageCount.split('-');
      estimatedCount = parseInt(minStr, 10) || 1;
    } else if (rawImageCount.includes('+')) {
      estimatedCount = parseInt(rawImageCount.replace('+', ''), 10) || 1000;
    } else {
      estimatedCount = parseInt(rawImageCount, 10) || 1;
    }

    const isFreeTrial =
      source.toLowerCase().includes('trial') ||
      service.toLowerCase().includes('trial') ||
      rawImageCount === '1-3' ||
      rawImageCount === 'Trial (3)';
    const inquiryType = isFreeTrial ? 'free_trial' : 'quote';

    // 1. Save to MongoDB
    try {
      const collection = await getInquiriesCollection();
      await collection.insertOne({
        fullName,
        email,
        phone,
        company,
        service,
        type: inquiryType,
        imageCount: rawImageCount,
        imageCountRange: rawImageCount,
        imageCountEstimated: estimatedCount,
        turnaroundTime,
        instructions: `${instructions}${safeDriveLink ? `\nAssets Link: ${safeDriveLink}` : ''}`,
        attachments: safeDriveLink ? [safeDriveLink] : [],
        referenceLinks: safeDriveLink ? [safeDriveLink] : [],
        status: 'new',
        internalNotes: [],
        source,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('[Inquiry] Successfully logged new inquiry to MongoDB');
    } catch (dbErr) {
      console.error('[Inquiry] MongoDB insert failed:', dbErr);
      return NextResponse.json(
        { success: false, message: 'Unable to save your quote request right now. Please try again shortly.' },
        { status: 503, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    // 2. Send email notification if SMTP is configured
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const toEmail = process.env.TO_EMAIL || 'info@ikoniz.com';

    if (smtpHost && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });

        // Strip CRLF to prevent email header injection
        const safeSubject = sanitizeHeader(`[New Free Trial / Quote] ${fullName} - ${service}`);
        const safeFrom = sanitizeHeader(process.env.SMTP_FROM || `Ikoniz Limited <noreply@ikoniz.com>`);

        // HTML-escape all user content to prevent HTML / script injection in email clients
        await transporter.sendMail({
          from: safeFrom,
          to: toEmail,
          subject: safeSubject,
          html: `
            <h2>New Quote & Free Trial Request</h2>
            <p><strong>Name:</strong> ${escapeHtml(fullName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone || 'N/A')}</p>
            <p><strong>Company:</strong> ${escapeHtml(company || 'N/A')}</p>
            <p><strong>Service:</strong> ${escapeHtml(service)}</p>
            <p><strong>Image Count Selection:</strong> ${escapeHtml(rawImageCount)}</p>
            <p><strong>Turnaround Time:</strong> ${escapeHtml(turnaroundTime)}</p>
            <p><strong>Assets Link:</strong> ${safeDriveLink ? `<a href="${safeDriveLink}">${escapeHtml(safeDriveLink)}</a>` : 'None provided'}</p>
            <p><strong>Instructions:</strong> ${instructions ? escapeHtml(instructions).replace(/\n/g, '<br/>') : 'None provided'}</p>
          `,
        });
      } catch (mailErr) {
        console.warn('[Inquiry] SMTP send notice:', mailErr);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Your inquiry has been successfully received.',
        data: {
          fullName,
          service,
          imageCount: rawImageCount,
        },
      },
      { headers: getRateLimitHeaders(rateLimitResult) }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json(
      { success: false, message: msg },
      { status: 500, headers: getRateLimitHeaders(rateLimitResult) }
    );
  }
}
