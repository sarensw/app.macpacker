import en from "./translations/en.json";

export const locales = ["en", "zh"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export type Translations = typeof en;

export function isValidLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export async function getTranslations(locale: Locale): Promise<Translations> {
  switch (locale) {
    case "zh":
      return (await import("./translations/zh.json")).default;
    case "en":
    default:
      return (await import("./translations/en.json")).default;
  }
}

/** Puts values into a translation's `{name}` placeholders: counts, versions, dates. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** "4 Aug 2025" / "2025年8月4日", read in UTC so a date never slips a day on the build machine. */
export function formatDate(date: string, locale: Locale): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString(locale === "zh" ? "zh-CN" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
