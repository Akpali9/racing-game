import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  // Sign out
  await supabase.auth.signOut();

  // Return response
  return NextResponse.json(
    { success: true },
    {
      status: 200,
      headers: {
        'Set-Cookie': 'sb-access-token=; Max-Age=0; path=/; secure; samesite=lax',
      },
    }
  );
}
