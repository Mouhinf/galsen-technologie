const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|bingpreview|lighthouse|pagespeed|headless|puppeteer|playwright|selenium|uptime|pingdom|statuscake|datadog|curl|wget|python|node-fetch|axios|go-http|java\/|ahrefs|semrush|mj12bot|dotbot|bytespider|gptbot|claudebot|oai-searchbot|perplexitybot|yandex|baidu|duckduckbot|applebot/i;

export function detectDevice(ua: string | null): string {
  if (!ua) return 'desktop';
  if (/mobile|android|iphone|ipod|blackberry/i.test(ua)) return 'mobile';
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet';
  return 'desktop';
}

export function isAutomatedTraffic(ua: string | null | undefined): boolean {
  if (!ua || ua.trim().length < 10) return true;
  return BOT_UA_PATTERN.test(ua);
}

export function shouldSkipTrackingEvent(
  type: unknown,
  actionType: unknown,
  userAgent: string | null | undefined
): boolean {
  if (isAutomatedTraffic(userAgent)) return true;
  if (type === 'action' && actionType === 'scroll_depth') return true;
  return false;
}
