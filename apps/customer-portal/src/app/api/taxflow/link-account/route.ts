// src/app/api/taxflow/link-account/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

function generateUserToken(): string {
  const digits = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const letter = letters[Math.floor(Math.random() * letters.length)];
  return `TKX${digits}${letter}`;
}

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing Supabase env vars: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
      return NextResponse.json({ success: false, message: 'Server configuration error' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const sessionCookie = cookies().get('xeco_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const decoded: any = jwt.decode(sessionCookie);
    const merchantId = decoded?.merchantId;
    if (!merchantId) {
      return NextResponse.json({ success: false, message: 'Invalid session' }, { status: 401 });
    }

    const { kra_pin, taxpayer_name, taxpayer_type, obligations } = await req.json();

    if (!kra_pin || !taxpayer_name) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    // 1. Fetch the profile
    const { data: profile, error: profileError } = await supabase
      .from('taxpayer_profiles')
      .select('id')
      .eq('user_id', merchantId)
      .eq('kra_pin', kra_pin)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ success: false, message: 'Taxpayer profile not found. Please complete your profile setup first.' }, { status: 404 });
    }

    // 2. Check if already linked
    const { data: existingAuth } = await supabase
      .from('taxpayer_authorizations')
      .select('id')
      .eq('taxpayer_profile_id', profile.id)
      .eq('authorization_status', 'granted')
      .maybeSingle();

    if (existingAuth) {
      return NextResponse.json({ success: false, message: 'This KRA PIN is already linked.' }, { status: 409 });
    }

    // 3. Insert authorization
    const { data: authData, error: authError } = await supabase
      .from('taxpayer_authorizations')
      .insert({
        taxpayer_profile_id: profile.id,
        service_code: 'nil_return',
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

    // 4. Generate (or reuse) the user token for this merchant
    const merchantStr = String(merchantId);
    let userToken: string | null = null;

    const { data: existingToken } = await supabase
      .from('user_tokens')
      .select('token')
      .eq('merchant_id', merchantStr)
      .eq('is_active', true)
      .maybeSingle();

    if (existingToken?.token) {
      userToken = existingToken.token;
    } else {
      // try up to 20 unique candidates
      for (let attempt = 0; attempt < 20; attempt++) {
        const candidate = generateUserToken();
        const { error: insErr } = await supabase
          .from('user_tokens')
          .insert([{
            token: candidate,
            merchant_id: merchantStr,
            label: 'Primary',
            is_active: true,
            used_count: 0,
          }]);

        if (!insErr) {
          userToken = candidate;
          break;
        }
        // if error is unique violation → retry; else log and break
        console.warn('[link-account] token insert attempt failed:', insErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      id: authData.id,
      user_token: userToken,
    });
  } catch (err) {
    console.error('Link account error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
