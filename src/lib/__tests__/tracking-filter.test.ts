import {
  detectDevice,
  isAutomatedTraffic,
  shouldSkipTrackingEvent,
} from '../tracking-filter';

describe('Tracking filter (Neon write protection)', () => {
  const realChromeUA =
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

  it('identifies bots, crawlers, headless browsers and empty user-agents', () => {
    expect(isAutomatedTraffic('')).toBe(true);
    expect(isAutomatedTraffic(null)).toBe(true);
    expect(isAutomatedTraffic('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toBe(true);
    expect(isAutomatedTraffic('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)')).toBe(true);
    expect(isAutomatedTraffic('HeadlessChrome/142.0.0.0')).toBe(true);
    expect(isAutomatedTraffic('curl/8.5.0')).toBe(true);
    expect(isAutomatedTraffic(realChromeUA)).toBe(false);
  });

  it('always skips scroll_depth events and bot traffic while allowing real pageviews and CTA clicks', () => {
    expect(shouldSkipTrackingEvent('action', 'scroll_depth', realChromeUA)).toBe(true);
    expect(shouldSkipTrackingEvent('pageview', undefined, 'Googlebot/2.1')).toBe(true);
    expect(shouldSkipTrackingEvent('pageview', undefined, realChromeUA)).toBe(false);
    expect(shouldSkipTrackingEvent('action', 'click', realChromeUA)).toBe(false);
  });

  it('detects device categories accurately', () => {
    expect(detectDevice(realChromeUA)).toBe('mobile');
    expect(detectDevice('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe('tablet');
    expect(detectDevice('Mozilla/5.0 (X11; Linux x86_64) Chrome/134.0.0.0')).toBe('desktop');
  });
});
