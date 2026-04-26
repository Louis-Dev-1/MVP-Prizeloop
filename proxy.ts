import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match only authentication-related and protected routes:
     * - /dashboard (protected)
     * - /admin (protected)  
     * - /login (auth check)
     * - /signup (auth check)
     * - /auth/callback (auth callback)
     */
    '/dashboard/:path*',
    '/admin/:path*',
    '/login',
    '/signup',
    '/auth/callback',
  ],
}