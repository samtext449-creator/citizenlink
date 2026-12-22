// src/app/api/taxflow/linked-accounts/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ success: false }, { status: 500 });

    const supabase = createClient(supabaseUrl, supabaseKey);

    const sessionCookie = cookies().get('xeco_session')?.value;
    if (!sessionCookie) return NextResponse.json({ success: false }, { status: 401 });

    const decoded: any = jwt.decode(sessionCookie);
    const merchantId = decoded?.merchantId;
    if (!merchantId) return NextResponse.json({ success: false }, { status: 401 });

    const merchantStr = String(merchantId);

    // Fetch authorizations + profile
    const { data: auths, error } = await supabase
      .from('taxpayer_authorizations')
      .select(`
        id,
        granted_at,
        taxpayer_profiles!inner (
          user_id,
          kra_pin,
          taxpayer_name,
          taxpayer_type,
          taxpayer_obligations ( obligation_name )
        )
      `)
      .eq('authorization_status', 'granted')
      .eq('taxpayer_profiles.user_id', merchantId);

    if (error) {
      console.error('Fetch error:', error);
      return NextResponse.json({ success: false, message: 'Failed to fetch' }, { status: 500 });
    }

    // Fetch the active user token for this merchant (only one)
    const { data: tokenRow } = await supabase
      .from('user_tokens')
      .select('token')
      .eq('merchant_id', merchantStr)
      .eq('is_active', true)
      .maybeSingle();

    const sharedToken: string | undefined = tokenRow?.token || undefined;

    const accounts = auths.map((auth: any) => {
      const profile = auth.taxpayer_profiles;
      return {
        id: auth.id,
        pin: profile.kra_pin,
        name: profile.taxpayer_name,
        type: profile.taxpayer_type === 'Company' ? 'Company' : 'Individual',
        status: 'connected',
        lastVerified: new Date(auth.granted_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        obligations: profile.taxpayer_obligations.map((o: any) => o.obligation_name),
        user_token: sharedToken,
      };
    });

    return NextResponse.json({ success: true, accounts });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ success: false }, { status: 500 });

    const supabase = createClient(supabaseUrl, supabaseKey);

    const sessionCookie = cookies().get('xeco_session')?.value;
    if (!sessionCookie) return NextResponse.json({ success: false }, { status: 401 });

    const decoded: any = jwt.decode(sessionCookie);
    const merchantId = decoded?.merchantId;
    if (!merchantId) return NextResponse.json({ success: false }, { status: 401 });

    const merchantStr = String(merchantId);
    const { kra_pin } = await req.json();

    const { data: profile } = await supabase
      .from('taxpayer_profiles')
      .select('id')
      .eq('user_id', merchantId)
      .eq('kra_pin', kra_pin)
      .maybeSingle();

    if (!profile) return NextResponse.json({ success: false, message: 'Profile not found' }, { status: 404 });

    const { error } = await supabase
      .from('taxpayer_authorizations')
      .delete()
      .eq('taxpayer_profile_id', profile.id)
      .eq('authorization_status', 'granted');

    if (error) return NextResponse.json({ success: false, message: 'Failed to unlink' }, { status: 500 });

    // Deactivate the user token — after unlink, the token should no longer be usable
    await supabase
      .from('user_tokens')
      .update({ is_active: false })
      .eq('merchant_id', merchantStr);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ success: false }, { status: 500 });

    const supabase = createClient(supabaseUrl, supabaseKey);

    const sessionCookie = cookies().get('xeco_session')?.value;
    if (!sessionCookie) return NextResponse.json({ success: false }, { status: 401 });

    const decoded: any = jwt.decode(sessionCookie);
    const merchantId = decoded?.merchantId;
    if (!merchantId) return NextResponse.json({ success: false }, { status: 401 });

    const { kra_pin, action } = await req.json();

    if (action === 'suspend') {
      const { data: profile } = await supabase
        .from('taxpayer_profiles')
        .select('id')
        .eq('user_id', merchantId)
        .eq('kra_pin', kra_pin)
        .maybeSingle();

      if (!profile) return NextResponse.json({ success: false, message: 'Profile not found' }, { status: 404 });

      // Note: taxpayer_authorizations.authorization_status is likely an enum.
      // If 'suspended' isn't in the enum, we instead keep the row but set a temporary status.
      // For now, we soft-suspend by marking authorization_status as 'suspended' — make sure the enum has it.
      const { error } = await supabase
        .from('taxpayer_authorizations')
        .update({ authorization_status: 'suspended' })
        .eq('taxpayer_profile_id', profile.id);

      if (error) {
        console.error('[PATCH linked-accounts] suspend error:', error.message);
        return NextResponse.json({ success: false, message: 'Failed to suspend. Ask admin to add "suspended" to the enum.' }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
