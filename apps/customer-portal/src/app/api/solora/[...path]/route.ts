
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SOLORA_API_BASE_URL = process.env.SOLORA_API_BASE_URL?.replace(/\/+$/, '');

type RouteContext = {
  params: {
    path: string[];
  };
};

async function proxyToSolora(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const sessionCookie = request.cookies.get('xeco_session')?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!SOLORA_API_BASE_URL) {
      console.error('SOLORA_API_BASE_URL is not configured');

      return NextResponse.json(
        { success: false, error: 'SOLORA_BACKEND_NOT_CONFIGURED' },
        { status: 500 }
      );
    }

    const path = context.params.path
      .map((segment) => encodeURIComponent(segment))
      .join('/');

    const targetUrl = new URL(
      `/api/${path}`,
      `${SOLORA_API_BASE_URL}/`
    );

    targetUrl.search = request.nextUrl.search;

    const headers: Record<string, string> = {
      Cookie: `xeco_session=${sessionCookie}`,
      Accept: 'application/json',
    };

    const contentType = request.headers.get('content-type');

    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    const method = request.method.toUpperCase();

    const backendResponse = await fetch(targetUrl.toString(), {
      method,
      headers,
      body: ['GET', 'HEAD'].includes(method)
        ? undefined
        : await request.text(),
      cache: 'no-store',
    });

    const responseBody = await backendResponse.text();

    return new NextResponse(responseBody, {
      status: backendResponse.status,
      headers: {
        'Content-Type':
          backendResponse.headers.get('content-type') ||
          'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Solora proxy error:', error);

    return NextResponse.json(
      { success: false, error: 'SOLORA_PROXY_ERROR' },
      { status: 502 }
    );
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyToSolora(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyToSolora(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxyToSolora(request, context);
}
