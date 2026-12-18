export type PanelKey =
  | 'hero' | 'film' | 'offers' | 'athletics'
  | 'positions' | 'academics' | 'schedule' | 'contact';

export type ThemeName = string;

export interface SiteConfig {
  theme: ThemeName;
  arrangement: PanelKey[];
  /** Custom domains that serve this athlete's site (bare form; www is implied). */
  domains: string[];
  /** Site taken down on purpose: public routes answer 404 until this is removed. */
  offline?: boolean;
}

/** Body-panel order. Angelo edits this per athlete; athletes cannot. */
export const DEFAULT_ARRANGEMENT: PanelKey[] = [
  'hero', 'film', 'offers', 'athletics',
  'positions', 'academics', 'schedule', 'contact',
];

/** Repo-side, Angelo-only. Keyed by athlete slug. */
const siteConfigs: Record<string, SiteConfig> = {
  'tyler-baleno': {
    theme: 'tyler',
    arrangement: [...DEFAULT_ARRANGEMENT],
    domains: ['tylerbaleno.com'],
    // Offline 2026-12-17 (Angelo's call): lost the RMU offer, site is stale. Delete this line to restore.
    offline: true,
  },
};

export function getSiteConfig(slug: string): SiteConfig {
  const cfg = siteConfigs[slug];
  if (!cfg) throw new Error(`No site config for slug "${slug}"`);
  return cfg;
}

/** Public response for a site that is deliberately offline. */
export function offlineResponse(slug: string): Response | null {
  if (!siteConfigs[slug]?.offline) return null;
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not available</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0E0E10;color:#F5F3EF;font-family:system-ui,sans-serif"><p>This page is not available right now.</p></body>',
    { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  );
}

/** Tenant resolution: request hostname -> athlete slug (null = platform host). */
export function resolveSlugFromHost(hostname: string): string | null {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  for (const [slug, cfg] of Object.entries(siteConfigs)) {
    if (cfg.domains.includes(host)) return slug;
  }
  return null;
}
