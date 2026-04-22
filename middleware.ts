import { updateSession } from '@/lib/supabase/proxy'
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  try {
    return await updateSession(request)
  } catch (err) {
    console.error('MIDDLEWARE FAILED:', err)
    // Optionally redirect to a custom error page
    // return NextResponse.redirect(new URL('/error', request.url))
    return new NextResponse('Service Unavailable', { status: 500 })
  }
}

export const config = { /* your matcher */ }
