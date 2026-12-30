'use client';

import { useCallback } from 'react';

const RECENT_VIEWS_TTL_MS = 5 * 60 * 1000;
const recentPageViews = new Map<string, number>();

function sendTrack(body: object) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const sent = navigator.sendBeacon('/api/track', JSON.stringify(body));
      if (sent) return;
    }
    fetch('/api/track', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore client tracking errors silently
  }
}

/**
 * Hook léger pour suivre les clics CTA explicites.
 * Le suivi de scroll (scroll_depth) a été retiré : Microsoft Clarity le couvre déjà
 * côté client sans saturer les écritures PostgreSQL Neon.
 */
export function useTracking() {
  const trackEvent = useCallback((actionType: string, metadata?: Record<string, unknown>) => {
    if (!actionType || actionType === 'scroll_depth') return;
    sendTrack({ type: 'action', actionType, metadata: metadata || {} });
  }, []);

  return { trackEvent };
}

export async function trackPageView(path: string) {
  if (!path || path.startsWith('/admin') || path.startsWith('/api/')) return;
  if (typeof window === 'undefined') return;

  const fullPath = path + window.location.search;
  const now = Date.now();
  const lastSent = recentPageViews.get(fullPath);
  if (lastSent && now - lastSent < RECENT_VIEWS_TTL_MS) return;
  recentPageViews.set(fullPath, now);

  sendTrack({
    type: 'pageview',
    path: fullPath,
    referrer: document.referrer || null,
    userAgent: navigator.userAgent,
  });
}
