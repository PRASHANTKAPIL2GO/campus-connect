import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Pass-through middleware - auth protection handled client-side
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
