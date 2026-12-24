import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET =
  process.env.JWT_SECRET || 'sss_hospital_review_jwt_secret_2026_change_in_prod';

export async function middleware(request) {
  const token = request.cookies.get('auth_token')?.value;
  const path = request.nextUrl.pathname;

  // Public routes
  if (
    path === '/' ||
    path.startsWith('/login') ||
    path.startsWith('/review') ||
    path.startsWith('/api/public') ||
    path.startsWith('/api/auth') ||
    path.startsWith('/uploads')
  ) {
    return NextResponse.next();
  }

  if (!token) {
    if (path.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    await jwtVerify(token, secret);
    return NextResponse.next();
  } catch {
    if (path.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('auth_token');
    return response;
  }
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/:path*',
  ],
};
