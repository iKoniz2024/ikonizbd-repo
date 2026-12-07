import { NextResponse } from 'next/server';
import { connectDB, getSeoCollection, SeoSettingsDoc, SeoPageItemDoc } from '@/lib/db/mongodb';
import { verifyAuth } from '@/lib/auth';
import { invalidateCache } from '@/lib/cache';
import { sanitizeNoSql } from '@/lib/security';
import {
  getSeoSettings,
  isValidUrl,
  cleanKeywords,
  SeoSettings,
  DefaultSeoConfig,
  DEFAULT_SEO_SETTINGS,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getSeoSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve SEO settings.';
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
    const body = sanitizeNoSql(rawBody) as Partial<SeoSettings>;

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid SEO settings payload.' },
        { status: 400 }
      );
    }

    const currentSettings = await getSeoSettings();

    // 1. Process Default SEO
    const incomingDefault = (body.defaultSeo || {}) as Partial<DefaultSeoConfig>;
    const siteUrl = (incomingDefault.siteUrl || currentSettings.defaultSeo.siteUrl || 'https://ikoniz.com').trim();
    if (!isValidUrl(siteUrl)) {
      return NextResponse.json(
        { success: false, error: 'Website Base URL must be a valid http or https URL.' },
        { status: 400 }
      );
    }

    const defaultOgImage = incomingDefault.defaultOgImage?.trim();
    if (defaultOgImage && !isValidUrl(defaultOgImage) && !defaultOgImage.startsWith('/')) {
      return NextResponse.json(
        { success: false, error: 'Default Social Share Image must be a valid URL or path.' },
        { status: 400 }
      );
    }

    const updatedDefaultSeo: DefaultSeoConfig = {
      siteName: (incomingDefault.siteName || currentSettings.defaultSeo.siteName || 'Ikoniz Limited').trim(),
      siteUrl,
      titleTemplate: (incomingDefault.titleTemplate || currentSettings.defaultSeo.titleTemplate || '%s | Ikoniz Limited').trim(),
      defaultTitle: (incomingDefault.defaultTitle || currentSettings.defaultSeo.defaultTitle).trim(),
      defaultDescription: (incomingDefault.defaultDescription || currentSettings.defaultSeo.defaultDescription).trim(),
      defaultKeywords: cleanKeywords(incomingDefault.defaultKeywords || currentSettings.defaultSeo.defaultKeywords),
      defaultOgImage: defaultOgImage || currentSettings.defaultSeo.defaultOgImage,
      twitterCard: incomingDefault.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
      twitterHandle: (incomingDefault.twitterHandle || currentSettings.defaultSeo.twitterHandle || '@ikonizlimited').trim(),
      defaultRobots: {
        index: incomingDefault.defaultRobots?.index !== false,
        follow: incomingDefault.defaultRobots?.follow !== false,
      },
    };

    // 2. Process Page-Specific SEO
    const updatedPages: Record<string, SeoPageItemDoc> = {};
    const rawPages = body.pages || currentSettings.pages;

    for (const [pathKey, pageData] of Object.entries(rawPages)) {
      if (!pageData || typeof pageData !== 'object') continue;

      const title = (pageData.title || '').trim();
      const description = (pageData.description || '').trim();

      const canonicalUrl = pageData.canonicalUrl?.trim();
      if (canonicalUrl && !isValidUrl(canonicalUrl)) {
        return NextResponse.json(
          { success: false, error: `Invalid canonical URL for ${pathKey}: ${canonicalUrl}` },
          { status: 400 }
        );
      }

      const ogImage = pageData.ogImage?.trim();
      if (ogImage && !isValidUrl(ogImage) && !ogImage.startsWith('/')) {
        return NextResponse.json(
          { success: false, error: `Invalid OG image URL for ${pathKey}: ${ogImage}` },
          { status: 400 }
        );
      }

      const twitterImage = pageData.twitterImage?.trim();
      if (twitterImage && !isValidUrl(twitterImage) && !twitterImage.startsWith('/')) {
        return NextResponse.json(
          { success: false, error: `Invalid Twitter image URL for ${pathKey}: ${twitterImage}` },
          { status: 400 }
        );
      }

      updatedPages[pathKey] = {
        path: pathKey,
        pageName: (pageData.pageName || DEFAULT_SEO_SETTINGS.pages[pathKey]?.pageName || pathKey).trim(),
        title: title || DEFAULT_SEO_SETTINGS.pages[pathKey]?.title || updatedDefaultSeo.defaultTitle,
        description: description || DEFAULT_SEO_SETTINGS.pages[pathKey]?.description || updatedDefaultSeo.defaultDescription,
        canonicalUrl: canonicalUrl || `${siteUrl}${pathKey === '/' ? '' : pathKey}`,
        keywords: cleanKeywords(pageData.keywords || DEFAULT_SEO_SETTINGS.pages[pathKey]?.keywords),
        ogTitle: (pageData.ogTitle || title || DEFAULT_SEO_SETTINGS.pages[pathKey]?.ogTitle || '').trim(),
        ogDescription: (pageData.ogDescription || description || DEFAULT_SEO_SETTINGS.pages[pathKey]?.ogDescription || '').trim(),
        ogImage: ogImage || DEFAULT_SEO_SETTINGS.pages[pathKey]?.ogImage || updatedDefaultSeo.defaultOgImage,
        twitterTitle: (pageData.twitterTitle || pageData.ogTitle || title || '').trim(),
        twitterDescription: (pageData.twitterDescription || pageData.ogDescription || description || '').trim(),
        twitterImage: twitterImage || ogImage || DEFAULT_SEO_SETTINGS.pages[pathKey]?.twitterImage || updatedDefaultSeo.defaultOgImage,
        twitterCard: pageData.twitterCard === 'summary' ? 'summary' : 'summary_large_image',
        noIndex: pageData.noIndex === true,
        noFollow: pageData.noFollow === true,
        changeFrequency: pageData.changeFrequency || DEFAULT_SEO_SETTINGS.pages[pathKey]?.changeFrequency || 'weekly',
        priority: typeof pageData.priority === 'number' ? pageData.priority : DEFAULT_SEO_SETTINGS.pages[pathKey]?.priority || 0.8,
        updatedAt: new Date().toISOString(),
      };
    }

    // 3. Process Robots
    const incomingRobots = body.robots || currentSettings.robots;
    const updatedRobots = {
      allowAll: incomingRobots.allowAll !== false,
      disallowedPaths: Array.isArray(incomingRobots.disallowedPaths)
        ? incomingRobots.disallowedPaths.map((p) => p.trim()).filter((p) => p.length > 0)
        : ['/admin', '/api'],
      customRules: (incomingRobots.customRules || '').trim(),
    };

    // 4. Process Structured Data
    const incomingOrg = body.structuredData?.organization || currentSettings.structuredData.organization;
    const updatedOrg = {
      name: (incomingOrg.name || 'Ikoniz Limited').trim(),
      legalName: (incomingOrg.legalName || 'Ikoniz Limited LLC').trim(),
      url: (incomingOrg.url || siteUrl).trim(),
      logo: (incomingOrg.logo || `${siteUrl}/favicon.svg`).trim(),
      description: (incomingOrg.description || updatedDefaultSeo.defaultDescription).trim(),
      email: (incomingOrg.email || 'contact@ikoniz.com').trim(),
      telephone: (incomingOrg.telephone || '+1-307-200-8440').trim(),
      address: {
        streetAddress: (incomingOrg.address?.streetAddress || '1309 Coffeen Avenue STE 1200').trim(),
        addressLocality: (incomingOrg.address?.addressLocality || 'Sheridan').trim(),
        addressRegion: (incomingOrg.address?.addressRegion || 'WY').trim(),
        postalCode: (incomingOrg.address?.postalCode || '82801').trim(),
        addressCountry: (incomingOrg.address?.addressCountry || 'US').trim(),
      },
      sameAs: Array.isArray(incomingOrg.sameAs)
        ? incomingOrg.sameAs.map((s) => s.trim()).filter((s) => s.length > 0)
        : currentSettings.structuredData.organization.sameAs,
    };

    const now = new Date();
    const updateDoc: SeoSettingsDoc = {
      key: 'seo_settings',
      defaultSeo: updatedDefaultSeo,
      pages: updatedPages,
      robots: updatedRobots,
      structuredData: {
        organization: updatedOrg,
      },
      updatedAt: now,
    };

    const col = await getSeoCollection();
    await col.updateOne({ key: 'seo_settings' }, { $set: updateDoc }, { upsert: true });

    // 5. Dual-sync with homepage_settings and about_settings to prevent duplicate/desynced SEO states
    try {
      const db = await connectDB();

      // Sync Homepage SEO if root path '/' was updated
      if (updatedPages['/']) {
        const homeSeo = updatedPages['/'];
        await db.collection('homepage').updateOne(
          { key: 'homepage_settings' },
          {
            $set: {
              'seo.metaTitle': homeSeo.title,
              'seo.metaDescription': homeSeo.description,
              'seo.keywords': homeSeo.keywords || [],
              'seo.ogImage': homeSeo.ogImage || '',
            },
          }
        );
        invalidateCache('homepage');
      }

      // Sync About Us SEO if '/about-us' was updated
      if (updatedPages['/about-us']) {
        const aboutSeo = updatedPages['/about-us'];
        await db.collection('about').updateOne(
          { key: 'about_settings' },
          {
            $set: {
              'seo.metaTitle': aboutSeo.title,
              'seo.metaDescription': aboutSeo.description,
              'seo.keywords': aboutSeo.keywords || [],
              'seo.ogImage': aboutSeo.ogImage || '',
            },
          }
        );
        invalidateCache('about');
      }
    } catch (syncErr) {
      console.warn('[SEO CMS] Cross-module sync warning:', syncErr);
    }

    invalidateCache('seo');
    const finalSettings = await getSeoSettings();
    return NextResponse.json({
      success: true,
      message: 'Centralized SEO & metadata settings saved successfully.',
      settings: finalSettings,
    });
  } catch (error: unknown) {
    console.error('Error saving SEO settings:', error);
    const message = error instanceof Error ? error.message : 'Server error saving SEO settings.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
