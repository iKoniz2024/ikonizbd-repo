import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { checkRateLimit, getClientIp, getRateLimitHeaders } from '@/lib/rateLimit';
import {
  listMediaFiles,
  detectAndValidateImageType,
  uploadMediaBuffer,
  getMediaUsages,
  MAX_FILE_SIZE,
  MediaFileMeta,
} from '@/lib/media';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const category = searchParams.get('category') || undefined;
    const includeUsage = searchParams.get('includeUsage') !== 'false';
    const rawPage = parseInt(searchParams.get('page') || '0', 10);
    const rawLimit = parseInt(searchParams.get('limit') || '0', 10);
    const pagination =
      rawLimit > 0
        ? { page: rawPage > 0 ? rawPage : 1, limit: Math.min(200, rawLimit) }
        : undefined;

    const files = await listMediaFiles(search, category, pagination);
    if (!includeUsage) {
      return NextResponse.json({ success: true, count: files.length, files });
    }

    const usageMap = await getMediaUsages(files.map((file) => file.filename));
    const filesWithUsage = files.map((file) => ({
      ...file,
      usage: usageMap.get(file.filename) || [],
    }));
    return NextResponse.json({ success: true, count: filesWithUsage.length, files: filesWithUsage });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to list media files';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await verifyAuth(request);
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  // Rate limiting: 50 media uploads per 10 minutes
  const clientIp = getClientIp(request);
  const rateLimitResult = checkRateLimit(`media_upload:${clientIp}`, 50, 10 * 60);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Upload rate limit exceeded. Please wait ${rateLimitResult.resetSeconds} seconds before uploading more files.`,
      },
      {
        status: 429,
        headers: getRateLimitHeaders(rateLimitResult),
      }
    );
  }

  try {
    const formData = await request.formData();
    const uploadedFiles = formData.getAll('files') as File[];
    const singleFile = formData.get('file') as File | null;

    const allFiles: File[] = [];
    if (singleFile && singleFile instanceof File && singleFile.size > 0) {
      allFiles.push(singleFile);
    }
    for (const f of uploadedFiles) {
      if (f instanceof File && f.size > 0 && !allFiles.includes(f)) {
        allFiles.push(f);
      }
    }

    if (allFiles.length === 0) {
      return NextResponse.json({ success: false, error: 'No files provided for upload.' }, { status: 400 });
    }

    const savedFiles: MediaFileMeta[] = [];
    const errors: string[] = [];

    for (const file of allFiles) {
      // 1. File size check
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`"${file.name}" exceeds the 15MB size limit.`);
        continue;
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // 2. Validate magic bytes (never trust client headers)
      const validation = detectAndValidateImageType(buffer);
      if (!validation.valid || !validation.mimeType || !validation.ext) {
        errors.push(`"${file.name}": ${validation.error || 'Invalid file format.'}`);
        continue;
      }

      // 3. Upload to GridFS
      const meta = await uploadMediaBuffer(buffer, file.name, validation.mimeType, validation.ext);
      savedFiles.push(meta);
    }

    if (savedFiles.length === 0) {
      return NextResponse.json(
        { success: false, error: errors.join(' ') || 'All file uploads failed validation.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Successfully uploaded ${savedFiles.length} file(s).`,
        files: savedFiles,
        errors: errors.length > 0 ? errors : undefined,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Media upload failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
