// src/app/api/taxflow/subscription/route.ts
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

    // 1. Fetch all available plans
    const { data: plans, error: plansError } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('price_monthly', { ascending: true });

    if (plansError) throw plansError;

    // 2. Fetch the user's current subscription
    const { data: currentSub } = await supabase
      .from('user_subscriptions')
      .select(`
        *,
        subscription_plans (*)
      `)
      .eq('user_id', merchantId)
      .maybeSingle();

    return NextResponse.json({
      success: true,
      plans: plans || [],
      currentSubscription: currentSub || null,
    });
  } catch (err) {
    console.error('Fetch subscription error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// POST: Subscribe to a plan
export async function POST(req: Request) {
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

    const { plan_id } = await req.json();

    // Insert or Update the user's subscription
    const { error } = await supabase
      .from('user_subscriptions')
      .upsert({
        user_id: merchantId,
        plan_id: plan_id,
        status: 'active',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Subscription updated' });
  } catch (err) {
    console.error('Update subscription error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
