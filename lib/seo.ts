import type { Metadata } from "next";
import { locales } from "@/lib/i18n";

/**
 * Origin used for all canonical / hreflang / OpenGraph URLs.
 *
 * Defaults to the production domain so every environment ships correct,
 * production-pointing metadata out of the box. Deployments that should be
 * self-referential (e.g. the staging mirror) set `NEXT_PUBLIC_SITE_URL` to
 * their own origin so canonicals, hreflang, sitemap and OG URLs all match
 * the domain actually serving them.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://macpacker.app"
).replace(/\/$/, "");

/**
 * The link-preview card, one per locale (1200×630, for summary_large_image).
 * Rendered from press-kit/og.beastproj with FrameBeast, see CLAUDE.md.
 */
export function ogImage(locale: string) {
  const zh = locale === "zh";
  return {
    url: zh ? "/og-zh.jpg" : "/og.jpg",
    width: 1200,
    height: 630,
    alt: zh ? "MacPacker：macOS 的压缩包管理器" : "MacPacker, the archive manager for macOS",
  };
}

/**
 * A search snippet from running text, at most `max` characters (about what
 * Google shows) and never cut mid-word: whole sentences when they fill most of
 * it, otherwise cut at a word and ended with "…".
 */
export function snippet(text: string, locale: string, max = 160): string {
  if (text.length <= max) return text;
  let out = "";
  for (const { segment } of new Intl.Segmenter(locale, { granularity: "sentence" }).segment(text)) {
    if ((out + segment).trimEnd().length > max) break;
    out += segment;
  }
  out = out.trimEnd();
  return out.length >= max * 0.6 ? out : `${text.slice(0, max - 1).replace(/[\s,;:(]*\s+\S*$/, "")}…`;
}

/**
 * Build a consistent SEO metadata block for a localized route.
 *
 * Every page gets a self-referential canonical, a full hreflang set
 * (en + zh + x-default), and complete OpenGraph + Twitter cards with an
 * image — so social previews and search engines treat each URL correctly.
 *
 * `path` is the route below the locale segment, e.g. "" (home), "/docs",
 * "/docs/zip", "/press". Pass already-localized `title` / `description`.
 */
export function pageMetadata(opts: {
  locale: string;
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
}): Metadata {
  const { locale, path, title, description, type = "website" } = opts;
  const url = `${SITE_URL}/${locale}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(
          locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
        ),
        "x-default": `${SITE_URL}/en${path}`,
      },
    },
    openGraph: {
      title,
      description,
      siteName: "MacPacker",
      type,
      locale: locale === "zh" ? "zh_CN" : "en_US",
      alternateLocale: locale === "zh" ? "en_US" : "zh_CN",
      url,
      images: [ogImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage(locale)],
    },
  };
}
