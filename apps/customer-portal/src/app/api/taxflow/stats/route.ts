// src/app/api/taxflow/stats/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const backendUrl = process.env.AUTH_ENGINE_URL;

    if (!supabaseUrl || !supabaseKey || !backendUrl) {
      return NextResponse.json({ success: false }, { status: 500 });
    }

    const sessionCookie = cookies().get('xeco_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const meRes = await fetch(`${backendUrl}/v1/auth/taxflow/me`, {
      method: 'GET',
      headers: { Cookie: `xeco_session=${sessionCookie}` },
      cache: 'no-store',
    });
    if (!meRes.ok) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const me = await meRes.json();
    const merchantId = me?.data?.merchant_id;
    if (!merchantId) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Linked KRA accounts count
    const { count: linkedAccountsCount, error: linkError } = await supabase
      .from('taxpayer_authorizations')
      .select('id, taxpayer_profiles!inner ( user_id )', { count: 'exact', head: true })
      .eq('authorization_status', 'granted')
      .eq('taxpayer_profiles.user_id', merchantId);

    if (linkError) {
      console.error('Stats link count error:', linkError.message);
    }

    // 2. Service token balance
    const { data: tokenRow, error: tokenError } = await supabase
      .from('service_tokens')
      .select('balance')
      .eq('merchant_id', String(merchantId))
      .maybeSingle();

    if (tokenError) {
      console.error('Stats token read error:', tokenError.message);
    }

    const serviceTokens = Number(tokenRow?.balance ?? 0);

    // 3. User token ID (for the "Token ID" card)
    const { data: userTokenRow } = await supabase
      .from('user_tokens')
      .select('token')
      .eq('merchant_id', String(merchantId))
      .eq('is_active', true)
      .maybeSingle();

    const userToken = userTokenRow?.token || null;

    // 4. Placeholders
    const activeAutomationsCount = 0;
    const submissionsCount = 0;

    return NextResponse.json(
      {
        success: true,
        stats: {
          linkedAccounts: linkedAccountsCount || 0,
          activeAutomations: activeAutomationsCount,
          submissions: submissionsCount,
          serviceTokens,
          userToken,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('Stats error:', err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
