import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, locales, type Locale } from "@/lib/i18n";

function parseAcceptLanguage(header: string): Locale | undefined {
  if (!header) return undefined;

  // Parse "zh-CN,zh;q=0.9,en;q=0.8" into sorted [{ lang: "zh-cn", q: 1 }, ...]
  const entries = header.split(",").map((part) => {
    const [lang, ...params] = part.trim().split(";");
    const qParam = params.find((p) => p.trim().startsWith("q="));
    const q = qParam ? parseFloat(qParam.trim().slice(2)) : 1;
    return { lang: lang.trim().toLowerCase(), q: isNaN(q) ? 0 : q };
  });

  entries.sort((a, b) => b.q - a.q);

  for (const { lang } of entries) {
    // Try exact match first (e.g. "en" matches "en")
    const exact = locales.find((l) => l === lang);
    if (exact) return exact;
    // Try prefix match (e.g. "zh-cn" starts with "zh")
    const prefix = locales.find((l) => lang.startsWith(l + "-"));
    if (prefix) return prefix;
  }
  return undefined;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    /\.\w+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Check if the pathname already starts with a locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // PayPal sends donors back to /thanks with the donation's details (transaction,
  // amount) in the query, or as a POST. A 303 to the bare page drops them and turns
  // the POST into a GET, so they never reach the page or the analytics.
  const isThanks = pathname === "/thanks" || locales.some((l) => pathname === `/${l}/thanks`);
  const paypalReturn = isThanks && (request.nextUrl.search !== "" || request.method === "POST");

  if (pathnameHasLocale && !paypalReturn) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  if (!pathnameHasLocale) {
    // Detect preferred locale from Accept-Language header
    // Parse properly: extract language tags and match against supported locales
    // in order of user preference (highest quality factor first)
    const acceptLanguage = request.headers.get("accept-language") ?? "";
    const locale = parseAcceptLanguage(acceptLanguage) ?? defaultLocale;
    url.pathname = `/${locale}${pathname}`;
  }
  if (paypalReturn) {
    url.search = "";
    return NextResponse.redirect(url, 303);
  }

  // Redirect to locale-prefixed path. Use 308 (permanent) so search engines
  // pass link equity to the localized URL instead of treating it as temporary.
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: [
    // Skip Next internals, API routes, files with extensions, and the
    // metadata-file conventions Next.js serves at extension-less URLs.
    "/((?!_next|api|icon|apple-icon|opengraph-image|twitter-image|manifest|sitemap|robots|favicon\\.ico|.*\\..*).*)",
  ],
};
