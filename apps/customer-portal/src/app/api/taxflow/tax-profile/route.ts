// src/app/api/taxflow/tax-profile/route.ts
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

    // 1. Fetch Taxpayer Profile
    const { data: profile, error: profileError } = await supabase
      .from('taxpayer_profiles')
      .select('*')
      .eq('user_id', merchantId)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ success: false, data: null }, { status: 404 });
    }

    // 2. Fetch Obligations
    const { data: obligations } = await supabase
      .from('taxpayer_obligations')
      .select('*')
      .eq('taxpayer_profile_id', profile.id);

    // 3. Fetch Linked Accounts to get Service Config
    const { data: authorizations } = await supabase
      .from('taxpayer_authorizations')
      .select('*')
      .eq('taxpayer_profile_id', profile.id)
      .eq('authorization_status', 'granted')
      .maybeSingle();

    // 4. Fetch User Profile for Review Status
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('profile_status, updated_at')
      .eq('user_id', merchantId)
      .maybeSingle();

    // 5. Construct the report object
    const formattedProfile = {
      taxpayer_name: profile.taxpayer_name || '—',
      kra_pin: profile.kra_pin || '—',
      taxpayer_type: profile.taxpayer_type || '—',
      status: profile.verification_status || '—',
      registered_on: profile.created_at ? new Date(profile.created_at).toISOString().split('T')[0] : null,
      tax_station: '—', // Not in DB yet

      obligations: obligations?.map(o => ({
        name: o.obligation_name || '—',
        status: o.obligation_status || '—',
        effective_from: o.effective_date || null,
        effective_to: o.expiry_date || null,
      })) || [],

      taxflow_configuration: {
        selected_service: authorizations?.service_code ? authorizations.service_code.replace(/_/g, ' ').toUpperCase() : '—',
        service_status: authorizations?.authorization_status || '—',
        subscription_plan: '—', // Not in DB yet
        subscription_status: '—', // Not in DB yet
        next_renewal: null,
      },

      profile_review: {
        status: userProfile?.profile_status || '—',
        reviewed_by: '—',
        reviewed_on: userProfile?.updated_at,
        notes: '—',
        rejection_reason: '—',
      },

      // These are placeholders until you plug in the KRA TCC API
      tcc: {
        status: '—',
        certificate_number: '—',
        issued_on: null,
        expires_on: null,
      },
      compliance: {
        status: '—',
        pending_returns: null,
        next_due_date: null,
        pending_liabilities: {
          has_pending: null,
          count: null,
          amount: null,
          currency: 'KES',
          checked_at: null,
        }
      },

      updated_at: profile.updated_at || userProfile?.updated_at || new Date().toISOString(),
    };

    return NextResponse.json({ success: true, data: formattedProfile });
  } catch (err) {
    console.error('Fetch tax profile error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
