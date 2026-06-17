interface Env {
  PUBLIC_SITE: Fetcher;
}

const LEGACY_PANEL_PREFIX = "/akademi-panel";
const NEXT_APP_PANEL_PREFIX = "/admin-panel";

const WORDPRESS_PREFIXES = [
  "/wp-admin",
  "/wp-content",
  "/wp-includes",
  "/wp-json",
];

const WORDPRESS_EXACT_PATHS = new Set([
  "/wp-login.php",
  "/wp-cron.php",
  "/xmlrpc.php",
]);

function normalizeLegacyPanelPath(url: URL) {
  if (url.pathname === LEGACY_PANEL_PREFIX || url.pathname.startsWith(`${LEGACY_PANEL_PREFIX}/`)) {
    url.pathname = url.pathname.replace(LEGACY_PANEL_PREFIX, NEXT_APP_PANEL_PREFIX) || NEXT_APP_PANEL_PREFIX;
    return Response.redirect(url.toString(), 308);
  }

  return null;
}

function isWordPressRequest(pathname: string) {
  if (WORDPRESS_EXACT_PATHS.has(pathname)) {
    return true;
  }

  return WORDPRESS_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const legacyPanelRedirect = normalizeLegacyPanelPath(url);

    if (legacyPanelRedirect) {
      return legacyPanelRedirect;
    }

    // Keep only explicit legacy WordPress endpoints on the existing origin.
    // Admin and auth routes now live in the Next.js app behind PUBLIC_SITE.
    if (isWordPressRequest(url.pathname)) {
      return fetch(request);
    }

    return env.PUBLIC_SITE.fetch(request);
  },
} satisfies ExportedHandler<Env>;
