// src/app/api/taxflow/link-account/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("Missing Supabase env vars: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
      return NextResponse.json({ success: false, message: 'Server configuration error' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the user's session from the cookie
    const sessionCookie = cookies().get('xeco_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    // Decode the JWT to get merchant_id
    const decoded: any = jwt.decode(sessionCookie);
    const merchantId = decoded?.merchantId;

    if (!merchantId) {
      return NextResponse.json({ success: false, message: 'Invalid session' }, { status: 401 });
    }

    const { kra_pin, taxpayer_name, taxpayer_type, obligations } = await req.json();

    if (!kra_pin || !taxpayer_name) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    // 1. Fetch the profile to ensure it belongs to this user
    const { data: profile, error: profileError } = await supabase
      .from('taxpayer_profiles')
      .select('id')
      .eq('user_id', merchantId)
      .eq('kra_pin', kra_pin)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ success: false, message: 'Taxpayer profile not found. Please complete your profile setup first.' }, { status: 404 });
    }

    // 2. Check if it's already linked (authorized)
    const { data: existingAuth } = await supabase
      .from('taxpayer_authorizations')
      .select('id')
      .eq('taxpayer_profile_id', profile.id)
      .eq('authorization_status', 'granted')
      .maybeSingle();

    if (existingAuth) {
       return NextResponse.json({ success: false, message: 'This KRA PIN is already linked.' }, { status: 409 });
    }

    // 3. Insert the authorization (The "Link")
    const { data: authData, error: authError } = await supabase
      .from('taxpayer_authorizations')
      .insert({
        taxpayer_profile_id: profile.id,
        service_code: 'nil_return', // Defaulting for now
        authorization_status: 'granted',
        authorization_method: 'digital_signature',
        granted_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (authError) {
      console.error('Auth insert error:', authError);
      return NextResponse.json({ success: false, message: 'Failed to link account' }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: authData.id });
  } catch (err) {
    console.error('Link account error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
