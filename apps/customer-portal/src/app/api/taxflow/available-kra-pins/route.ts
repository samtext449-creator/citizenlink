// src/app/api/taxflow/available-kra-pins/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ success: false }, { status: 500 });

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { searchParams } = new URL(req.url);
    const merchantId = searchParams.get('merchant_id');
    if (!merchantId) return NextResponse.json({ success: false }, { status: 400 });

    // Fetch all profiles for this user
    const { data: profiles, error: profileError } = await supabase
      .from('taxpayer_profiles')
      .select(`
        id, kra_pin, taxpayer_name, taxpayer_type,
        taxpayer_obligations ( obligation_name )
      `)
      .eq('user_id', merchantId);

    if (profileError || !profiles) return NextResponse.json({ success: true, accounts: [] });

    // Fetch existing authorizations to filter out linked ones
    const { data: auths } = await supabase
      .from('taxpayer_authorizations')
      .select('taxpayer_profile_id')
      .in('taxpayer_profile_id', profiles.map(p => p.id))
      .eq('authorization_status', 'granted');

    const linkedProfileIds = new Set(auths?.map(a => a.taxpayer_profile_id) || []);

    // Only return profiles that are NOT in the linked set
    const availableAccounts = profiles
      .filter(p => !linkedProfileIds.has(p.id))
      .map(p => ({
        kra_pin: p.kra_pin,
        taxpayer_name: p.taxpayer_name,
        taxpayer_type: p.taxpayer_type === 'Company' ? 'Company' : 'Individual',
        obligations: p.taxpayer_obligations.map((o: any) => o.obligation_name),
      }));

    return NextResponse.json({ success: true, accounts: availableAccounts });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
