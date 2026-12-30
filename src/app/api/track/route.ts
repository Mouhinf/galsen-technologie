import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { detectDevice, shouldSkipTrackingEvent } from '@/lib/tracking-filter';

const PAGEVIEW_DEDUP_MS = 5 * 60 * 1000; // 5 minutes
const MAX_DEDUP_ENTRIES = 2000;
const recentPageViews = new Map<string, number>();

function isDuplicatePageView(key: string, now: number): boolean {
  const prev = recentPageViews.get(key);
  if (prev && now - prev < PAGEVIEW_DEDUP_MS) {
    return true;
  }
  if (recentPageViews.size >= MAX_DEDUP_ENTRIES) {
    const oldestKey = recentPageViews.keys().next().value;
    if (oldestKey) recentPageViews.delete(oldestKey);
  }
  recentPageViews.set(key, now);
  return false;
}

function decodeHeaderValue(val: string | null): string | null {
  if (!val) return null;
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, path, referrer, userAgent, actionType, metadata } = body ?? {};

    const ua = String(userAgent || req.headers.get('user-agent') || '');
    if (shouldSkipTrackingEvent(type, actionType, ua)) {
      return new NextResponse(null, { status: 204 });
    }

    const sessionId = req.cookies.get('gs_session')?.value || crypto.randomUUID();
    const device = detectDevice(ua);

    // Utilise directement les en-têtes géographiques natifs Vercel (zéro appel réseau externe)
    const country = decodeHeaderValue(req.headers.get('x-vercel-ip-country'));
    const city = decodeHeaderValue(req.headers.get('x-vercel-ip-city'));
    const region = decodeHeaderValue(req.headers.get('x-vercel-ip-country-region'));

    if (
      type === 'pageview' &&
      typeof path === 'string' &&
      path.length > 0 &&
      !path.startsWith('/admin') &&
      !path.startsWith('/api/')
    ) {
      const dedupKey = `${sessionId}:${path}`;
      if (!isDuplicatePageView(dedupKey, Date.now())) {
        await prisma.visit.create({
          data: {
            sessionId,
            path: path.slice(0, 500),
            referrer: typeof referrer === 'string' ? referrer.slice(0, 500) : null,
            userAgent: ua.slice(0, 500),
            country,
            city,
            region,
            device,
          },
        });
      }
    } else if (type === 'action' && typeof actionType === 'string' && actionType.length > 0) {
      await prisma.userAction.create({
        data: {
          sessionId,
          actionType: actionType.slice(0, 100),
          metadata: metadata && typeof metadata === 'object' ? metadata : {},
        },
      });
    }

    const res = new NextResponse(null, { status: 204 });
    res.cookies.set('gs_session', sessionId, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
    });
    return res;
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
