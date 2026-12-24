import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export async function GET(request, { params }) {
  try {
    const { path: segments } = await params;
    const safeSegments = (segments || []).filter((s) => s !== '..' && !s.includes('/'));
    const filePath = path.resolve(process.cwd(), 'public', 'uploads', ...safeSegments);
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    return new NextResponse(data, {
      headers: {
        'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
