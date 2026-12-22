// Where the app lives. The repository moved from sarensw/MacPacker to the
// MacPacker organization; GitHub redirects the old address, but links go
// straight to the new one.
export const REPO_URL = "https://github.com/MacPacker/MacPacker";
export const RELEASES_URL = `${REPO_URL}/releases`;
export const APP_STORE_URL = "https://apps.apple.com/us/app/macpacker/id6473273874";
export const INQUIRY_EMAIL = "apps@sarensw.com";

// Apple's own badge, unaltered and 40px tall; its artwork is per language.
export const APP_STORE_BADGE = {
  en: { src: "/img/badges/mac-app-store-black-en-us.svg", width: 156 },
  zh: { src: "/img/badges/mac-app-store-black-zh-cn.svg", width: 140 },
} as const;

export const issueUrl = (n: number) => `${REPO_URL}/issues/${n}`;

/**
 * The repository's stars, for the hero, refreshed hourly with the page.
 * null when GitHub doesn't answer: the hero then leaves the count out.
 */
export async function getStars(): Promise<number | null> {
  try {
    const res = await fetch("https://api.github.com/repos/MacPacker/MacPacker", {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "macpacker.app" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const { stargazers_count } = (await res.json()) as { stargazers_count?: unknown };
    return typeof stargazers_count === "number" ? stargazers_count : null;
  } catch {
    return null;
  }
}
