export function getSiteUrl(): string | undefined {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.APP_URL,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (
      (trimmed.startsWith('https://') || trimmed.startsWith('http://')) &&
      !trimmed.includes('MY_APP_URL')
    ) {
      try {
        return new URL(trimmed).origin;
      } catch {
        continue;
      }
    }
  }

  return undefined;
}

export function getGoogleSiteVerification(): string | undefined {
  const raw = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (!raw || raw.startsWith('MY_')) return undefined;

  const contentMatch = raw.match(/content=["']([^"']+)["']/i);
  const token = (contentMatch ? contentMatch[1] : raw).trim();
  return token.length > 0 ? token : undefined;
}
