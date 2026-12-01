// src/app/api/auth/register/route.ts

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BACKEND_URL = process.env.AUTH_ENGINE_URL;

if (!BACKEND_URL) {
  throw new Error('AUTH_ENGINE_URL environment variable is not set');
}

const REQUEST_TIMEOUT_MS = 20000;

function getClientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for');
  if (!xff) return 'unknown';
  return xff.split(',')[0]?.trim() || 'unknown';
}

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();

  const secureHeaders = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    Pragma: 'no-cache',
    'X-Request-ID': requestId,
  };

  try {
    const rawBody = await request.json();

    // ── Validate the payload ────────────────────────────────
    const { email, password, fullName, phone, accountType, country, termsVersion } = rawBody;

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, code: 'INVALID_REQUEST', message: 'Valid email is required', requestId },
        { status: 400, headers: secureHeaders }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { success: false, code: 'INVALID_REQUEST', message: 'Password must be at least 8 characters', requestId },
        { status: 400, headers: secureHeaders }
      );
    }

    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return NextResponse.json(
        { success: false, code: 'INVALID_REQUEST', message: 'Full name is required', requestId },
        { status: 400, headers: secureHeaders }
      );
    }

    const validatedRequest = {
      email: email.trim().toLowerCase(),
      password,
      fullName: fullName.trim(),
      phone: phone ? phone.trim() : null,
      accountType: accountType || 'Individual',
      country: country || 'KE',
      termsVersion: termsVersion || '1.0',
    };

    // ── Forward to the Express backend ──────────────────────
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const backendResponse = await fetch(`${BACKEND_URL}/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': requestId,
        'X-Forwarded-For': getClientIp(request),
      },
      body: JSON.stringify(validatedRequest),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // ── Handle non-JSON responses ───────────────────────────
    const contentType = backendResponse.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST',
          message: 'The registration service is temporarily unavailable. Please try again.',
          requestId,
        },
        { status: 502, headers: secureHeaders }
      );
    }

    // ── Forward the backend's JSON response ─────────────────
    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: secureHeaders,
    });

  } catch (error: any) {
    const isTimeout = error?.name === 'AbortError' || error?.name === 'TimeoutError';

    if (isTimeout) {
      return NextResponse.json(
        { success: false, code: 'INVALID_REQUEST', message: 'Registration request timed out. Please try again.', requestId },
        { status: 504, headers: secureHeaders }
      );
    }

    console.error(JSON.stringify({ event: 'auth.register.proxy_error', requestId, errorName: error?.name || 'unknown', message: error?.message }));

    return NextResponse.json(
      { success: false, code: 'INVALID_REQUEST', message: 'An unexpected error occurred. Please try again.', requestId },
      { status: 500, headers: secureHeaders }
    );
  }
}
