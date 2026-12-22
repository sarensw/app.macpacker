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
 * How wide a text is in a search result, which Google cuts by width: a Chinese
 * character or full-width sign takes about two Latin letters. Titles have room
 * for 60, descriptions for 160 (__tests__/seo.test.ts checks every page).
 */
export function displayWidth(text: string): number {
  return [...text].reduce((n, c) => n + (c >= "\u2e80" ? 2 : 1), 0);
}

// as many whole sentences or words from the start of `text` as fit into `max`
function fit(text: string, locale: string, granularity: "sentence" | "word", max: number): string {
  let out = "";
  for (const { segment } of new Intl.Segmenter(locale, { granularity }).segment(text)) {
    if (displayWidth((out + segment).trimEnd()) > max) break;
    out += segment;
  }
  return out.trimEnd();
}

/**
 * A search snippet from running text, at most `max` wide (see displayWidth) and
 * never cut mid-word: whole sentences when they fill most of it, otherwise cut
 * at a word and ended with "…".
 */
export function snippet(text: string, locale: string, max = 160): string {
  if (displayWidth(text) <= max) return text;
  const sentences = fit(text, locale, "sentence", max);
  if (displayWidth(sentences) >= max * 0.6) return sentences;
  const words = fit(text, locale, "word", max - 1);
  // the segmenter sees no sentence end before a lower-case "macOS"
  return /[.!?。！？]$/.test(words) ? words : `${words.replace(/[\s,;:(，、；：（—–-]+$/, "")}…`;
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
 * Articles (guides, comparisons) need the room and go without the
 * " | MacPacker" that the layout adds to the other titles.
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
    title: type === "article" ? { absolute: title } : title,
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
