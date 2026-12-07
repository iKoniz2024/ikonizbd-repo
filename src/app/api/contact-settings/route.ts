import { NextResponse } from 'next/server';
import { connectDB, getContactCollection, ContactSettingsDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';
import {
  getContactSettings,
  isValidEmail,
  isValidUrl,
  ContactSettings,
  SocialLinkItem,
  ContactChannel,
  OfficeLocation,
} from '@/lib/contact';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getContactSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve contact settings.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json(
      { success: false, error: 'Unauthorized. Admin credentials required.' },
      { status: 401 }
    );
  }

  try {
    const rawBody = await request.json();
    const body = sanitizeNoSql(rawBody) as Partial<ContactSettings>;

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid contact settings payload.' },
        { status: 400 }
      );
    }

    if (body.companyName !== undefined && !String(body.companyName).trim()) {
      return NextResponse.json(
        { success: false, error: 'Company name cannot be empty.' },
        { status: 400 }
      );
    }

    // Server-side validation
    if (body.primaryEmail !== undefined && body.primaryEmail.trim()) {
      if (!isValidEmail(body.primaryEmail.trim())) {
        return NextResponse.json(
          { success: false, error: 'Primary email address format is invalid.' },
          { status: 400 }
        );
      }
    }

    if (body.mapEmbedUrl !== undefined && body.mapEmbedUrl.trim()) {
      if (!isValidUrl(body.mapEmbedUrl.trim())) {
        return NextResponse.json(
          { success: false, error: 'Google Maps embed URL must be a valid HTTP or HTTPS address.' },
          { status: 400 }
        );
      }
    }

    if (body.mapLink !== undefined && body.mapLink.trim() && !isValidUrl(body.mapLink.trim())) {
      return NextResponse.json(
        { success: false, error: 'Google Maps location link must be a valid HTTP or HTTPS address.' },
        { status: 400 }
      );
    }

    // Validate socialLinks URLs if provided
    if (Array.isArray(body.socialLinks)) {
      for (const item of body.socialLinks) {
        if (!item.platform || !item.platform.trim()) {
          return NextResponse.json(
            { success: false, error: 'Every social link must have a platform name.' },
            { status: 400 }
          );
        }
        if (item.url && item.url.trim() && !isValidUrl(item.url.trim())) {
          return NextResponse.json(
            {
              success: false,
              error: `Invalid URL format for ${item.platform}: "${item.url}". Must start with http:// or https://`,
            },
            { status: 400 }
          );
        }
      }
    }

    // Validate channels if provided
    if (Array.isArray(body.channels)) {
      for (const ch of body.channels) {
        if (!ch.label || !ch.label.trim()) {
          return NextResponse.json(
            { success: false, error: 'Every contact channel must have a descriptive label.' },
            { status: 400 }
          );
        }
        if (!ch.value || !ch.value.trim()) {
          return NextResponse.json(
            { success: false, error: `Value missing for channel "${ch.label}".` },
            { status: 400 }
          );
        }
        if (ch.type === 'email' && !isValidEmail(ch.value.trim())) {
          return NextResponse.json(
            { success: false, error: `Invalid email address format for channel "${ch.label}".` },
            { status: 400 }
          );
        }
      }
    }

    // Validate offices if provided
    if (Array.isArray(body.offices)) {
      for (const off of body.offices) {
        if (!off.title || !off.title.trim()) {
          return NextResponse.json(
            { success: false, error: 'Every office location must have a title.' },
            { status: 400 }
          );
        }
        if (!off.address || !off.address.trim()) {
          return NextResponse.json(
            { success: false, error: `Physical address missing for office "${off.title}".` },
            { status: 400 }
          );
        }
      }
    }

    const col = await getContactCollection();
    const current = await getContactSettings();

    const cleanChannels: ContactChannel[] = Array.isArray(body.channels)
      ? body.channels.map((ch, idx) => ({
          id: ch.id || `ch_${Date.now()}_${idx}`,
          type: ch.type || 'email',
          label: String(ch.label).trim(),
          value: String(ch.value).trim(),
          isPrimary: Boolean(ch.isPrimary),
          isActive: ch.isActive !== undefined ? Boolean(ch.isActive) : true,
          order: typeof ch.order === 'number' ? ch.order : idx + 1,
        }))
      : current.channels;

    const cleanOffices: OfficeLocation[] = Array.isArray(body.offices)
      ? body.offices.map((off, idx) => ({
          id: off.id || `off_${Date.now()}_${idx}`,
          title: String(off.title).trim(),
          address: String(off.address).trim(),
          businessHours: off.businessHours ? String(off.businessHours).trim() : '',
          phone: off.phone ? String(off.phone).trim() : '',
          email: off.email ? String(off.email).trim() : '',
          isActive: off.isActive !== undefined ? Boolean(off.isActive) : true,
          order: typeof off.order === 'number' ? off.order : idx + 1,
        }))
      : current.offices;

    const cleanSocialLinks: SocialLinkItem[] = Array.isArray(body.socialLinks)
      ? body.socialLinks.map((soc, idx) => ({
          id: soc.id || `soc_${Date.now()}_${idx}`,
          platform: String(soc.platform).trim(),
          url: String(soc.url).trim(),
          icon: soc.icon ? String(soc.icon).trim() : soc.platform,
          isActive: soc.isActive !== undefined ? Boolean(soc.isActive) : true,
          order: typeof soc.order === 'number' ? soc.order : idx + 1,
        }))
      : current.socialLinks;

    const updatedDoc: ContactSettingsDoc = {
      key: 'contact_settings',
      companyName: body.companyName !== undefined ? String(body.companyName).trim() : current.companyName,
      tagline: body.tagline !== undefined ? String(body.tagline).trim() : current.tagline,
      shortDescription:
        body.shortDescription !== undefined ? String(body.shortDescription).trim() : current.shortDescription,
      pageTitle: body.pageTitle !== undefined ? String(body.pageTitle).trim() : current.pageTitle,
      pageBadge: body.pageBadge !== undefined ? String(body.pageBadge).trim() : current.pageBadge,
      pageDescription:
        body.pageDescription !== undefined ? String(body.pageDescription).trim() : current.pageDescription,
      primaryEmail:
        body.primaryEmail !== undefined ? String(body.primaryEmail).trim() : current.primaryEmail,
      primaryPhone:
        body.primaryPhone !== undefined ? String(body.primaryPhone).trim() : current.primaryPhone,
      primaryWhatsapp:
        body.primaryWhatsapp !== undefined
          ? String(body.primaryWhatsapp).trim()
          : current.primaryWhatsapp,
      businessHours:
        body.businessHours !== undefined ? String(body.businessHours).trim() : current.businessHours,
      companyLogo:
        body.companyLogo !== undefined ? String(body.companyLogo).trim() : current.companyLogo || '',
      favicon: body.favicon !== undefined ? String(body.favicon).trim() : current.favicon,
      address: body.address !== undefined ? String(body.address).trim() : current.address,
      city: body.city !== undefined ? String(body.city).trim() : current.city,
      country: body.country !== undefined ? String(body.country).trim() : current.country,
      mapLink: body.mapLink !== undefined ? String(body.mapLink).trim() : current.mapLink,
      mapEmbedUrl: body.mapEmbedUrl !== undefined ? String(body.mapEmbedUrl).trim() : current.mapEmbedUrl,
      channels: cleanChannels,
      offices: cleanOffices,
      socialLinks: cleanSocialLinks,
      updatedAt: new Date(),
    };

    await col.updateOne(
      { key: 'contact_settings' },
      { $set: updatedDoc },
      { upsert: true }
    );

    // Also sync with homepage document for backwards compatibility
    try {
      const db = await connectDB();
      const homepageCol = db.collection('homepage');
      const socialMap: Record<string, string> = {};
      cleanSocialLinks
        .filter((s) => s.isActive)
        .forEach((s) => {
          const key = s.platform.toLowerCase().replace(/[^a-z]/g, '');
          socialMap[key] = s.url;
        });

      await homepageCol.updateOne(
        { key: 'homepage_settings' },
        {
          $set: {
            socialLinks: {
              facebook: socialMap.facebook || '',
              instagram: socialMap.instagram || '',
              linkedin: socialMap.linkedin || '',
              twitter: socialMap.twitter || socialMap.x || '',
              whatsapp: socialMap.whatsapp || '',
            },
          },
        }
      );
    } catch (syncErr) {
      console.warn('Sync to homepage settings warning:', syncErr);
    }

    invalidateCache('contact');
    invalidateCache('homepage');
    const refreshed = await getContactSettings();

    return NextResponse.json({
      success: true,
      message: 'Company profile settings updated successfully.',
      settings: refreshed,
    });
  } catch (error: unknown) {
    console.error('Error in PUT /api/contact-settings:', error);
    const message = error instanceof Error ? error.message : 'Failed to update contact settings.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
