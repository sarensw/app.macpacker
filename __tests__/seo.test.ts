import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { ogImage, pageMetadata, snippet } from "@/lib/seo";
import robots from "@/app/robots";
import { locales } from "@/lib/i18n";
import { formats, getAllFormatSlugs } from "@/lib/formats";
import { zhFormats } from "@/lib/formats-zh";
import { getCompetitorSlugs } from "@/lib/compare";

describe("sitemap.ts", () => {
  it("returns entries for all locales", () => {
    const entries = sitemap();
    const slugs = getAllFormatSlugs();
    const expectedCount =
      locales.length + // home
      locales.length + // press
      locales.length + // changelog
      locales.length + // privacy
      locales.length + // docs index
      locales.length + // compare hub
      locales.length + // compatibilitylab
      locales.length * getCompetitorSlugs().length + // head-to-head pages
      locales.length * slugs.length; // docs articles
    // Note: /blog is intentionally excluded (noindex until posts ship).
    expect(entries).toHaveLength(expectedCount);

    // The blog is omitted from the sitemap while it is noindex.
    expect(entries.some((e) => e.url?.endsWith("/blog"))).toBe(false);

    const urls = entries.map((e) => e.url);
    expect(urls).toContain("https://macpacker.app/en");
    expect(urls).toContain("https://macpacker.app/zh");
  });

  it("sets en as priority 1.0", () => {
    const entries = sitemap();
    const en = entries.find((e) => e.url?.includes("/en"));
    expect(en?.priority).toBe(1.0);
  });

  it("sets zh as lower priority", () => {
    const entries = sitemap();
    const zh = entries.find((e) => e.url?.includes("/zh"));
    expect(zh?.priority).toBe(0.8);
  });

  it("includes alternates for each entry", () => {
    const entries = sitemap();
    for (const entry of entries) {
      expect(entry.alternates?.languages).toBeDefined();
      const langs = entry.alternates?.languages as Record<string, string>;
      const urlPath = new URL(entry.url!).pathname;
      const pathSuffix = urlPath.replace(/^\/(en|zh)/, "");
      for (const locale of locales) {
        expect(langs[locale]).toBe(`https://macpacker.app/${locale}${pathSuffix}`);
      }
    }
  });

  it("has changeFrequency set", () => {
    const entries = sitemap();
    for (const entry of entries) {
      expect(entry.changeFrequency).toBe("monthly");
    }
  });
});

describe("link preview", () => {
  it("gives every locale its own card, and the file exists", () => {
    const urls = locales.map((l) => ogImage(l).url);
    expect(new Set(urls).size).toBe(locales.length);
    for (const url of urls) expect(existsSync(`public${url}`), url).toBe(true);
    const og = pageMetadata({ locale: "zh", path: "/docs", title: "t", description: "d" }).openGraph;
    expect(og?.images).toEqual([ogImage("zh")]);
  });
});

describe("docs descriptions", () => {
  it("end on a whole sentence within 160 characters", () => {
    expect(snippet("One two. Three four.", "en", 12)).toBe("One two.");
    const intros = [
      ...formats.map((f) => ["en", f.slug, f.articleIntro]),
      ...Object.entries(zhFormats).map(([slug, z]) => ["zh", slug, z.articleIntro]),
    ];
    for (const [locale, slug, intro] of intros) {
      const d = snippet(intro, locale);
      expect(d.length, `${locale}/${slug}`).toBeLessThanOrEqual(160);
      expect(d, `${locale}/${slug}`).toMatch(/[.!?。！？…]$/);
    }
  });
});

describe("robots.ts", () => {
  it("allows all user agents via a wildcard rule", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const wildcard = rules.find((r) => r.userAgent === "*");
    expect(wildcard).toBeDefined();
    expect(wildcard?.allow).toBe("/");
  });

  it("names AI crawlers explicitly with allow", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    for (const ua of ["GPTBot", "ClaudeBot", "PerplexityBot"]) {
      const rule = rules.find((r) => r.userAgent === ua);
      expect(rule, `expected a rule for ${ua}`).toBeDefined();
      expect(rule?.allow).toBe("/");
    }
  });

  it("includes sitemap URL", () => {
    const config = robots();
    expect(config.sitemap).toBe("https://macpacker.app/sitemap.xml");
  });
});
