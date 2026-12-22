import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import en from "@/lib/translations/en.json";
import { releaseFixture } from "./fixtures/release";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  usePathname: () => "/en",
}));

vi.mock("@/lib/release", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/release")>()),
  getReleaseData: vi.fn().mockResolvedValue(releaseFixture),
}));

// no request to GitHub from a test
vi.mock("@/lib/links", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/links")>()),
  getStars: vi.fn().mockResolvedValue(1776),
}));

import HomePage from "@/app/[locale]/page";
import ImprintPage from "@/app/[locale]/imprint/page";
import ThanksPage, { generateMetadata as thanksMetadata } from "@/app/[locale]/thanks/page";
import ChangelogPage from "@/app/[locale]/changelog/page";
import LabPage, { generateMetadata as labMetadata } from "@/app/[locale]/compatibilitylab/page";
import { formatCount, extensionCount, writeExtensions } from "@/lib/format-chips";
import { fill } from "@/lib/i18n";
import { REPO_URL, RELEASES_URL } from "@/lib/links";
import { SHIPPED } from "@/lib/lab";

async function renderEnPage() {
  const paramsPromise = Promise.resolve({ locale: "en" });
  const jsx = await HomePage({ params: paramsPromise });
  return render(<>{jsx}</>);
}

const linkOf = (text: string) => screen.getByText(text).closest("a");

afterEach(() => {
  cleanup();
});

describe("English page - header", () => {
  it("renders the MacPacker wordmark in the header", async () => {
    await renderEnPage();
    expect(screen.getByRole("banner")).toHaveTextContent("MacPacker");
  });

  it("links Compare, CompatibilityLab, Docs and Changelog", async () => {
    await renderEnPage();
    const nav = screen.getByRole("navigation");
    for (const [label, href] of [
      ["Compare", "/en/compare"],
      ["CompatibilityLab", "/en/compatibilitylab"],
      ["Docs", "/en/docs"],
      ["Changelog", "/en/changelog"],
    ]) {
      expect(nav.querySelector(`a[href="${href}"]`)?.textContent).toBe(label);
    }
  });

  it("sends the Download button to the download section", async () => {
    await renderEnPage();
    const dl = screen.getByRole("banner").querySelector('a[href="/en#get"]');
    expect(dl?.textContent).toBe(en.nav.downloadCta);
  });
});

describe("English page - directories", () => {
  // A directory drops its listing, or stops passing the link on, when ours goes missing.
  it("links back to every directory with a plain link", async () => {
    const { container } = await renderEnPage();
    for (const href of ["https://curlship.com", "https://www.trymacapps.com"]) {
      const link = container.querySelector(`a[href="${href}"]`);
      expect(link, href).not.toBeNull();
      expect(link?.getAttribute("rel") ?? "").not.toMatch(/nofollow|ugc|sponsored/);
    }
  });
});

describe("English page - hero", () => {
  it("renders the title, the lede with the registry's counts and the latest version", async () => {
    await renderEnPage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en.hero.title);
    const sub = fill(en.hero.sub, { formats: formatCount, writes: writeExtensions.length });
    expect(sub).not.toContain("{");
    expect(screen.getByText(sub)).toBeInTheDocument();
    expect(screen.getByText("v0.15.1")).toBeInTheDocument();
  });

  it("keeps free and open source above the fold, with the live star count", async () => {
    await renderEnPage();
    const tag = screen.getByText(en.hero.eyebrowFree).closest("a");
    expect(tag).toHaveAttribute("href", REPO_URL);
    expect(tag).toHaveTextContent("★ 1,776 on GitHub");
  });

  it("tags the command line as a beta until 1.5.0 is the latest release", async () => {
    await renderEnPage();
    expect(screen.getAllByText(en.home.cliBeta).length).toBeGreaterThan(0);
  });

  it("links the App Store badge, in the hero and the download section", async () => {
    await renderEnPage();
    const badges = screen.getAllByAltText(en.home.appStoreAlt);
    expect(badges).toHaveLength(2);
    for (const badge of badges) {
      expect(badge.closest("a")).toHaveAttribute("href", "https://apps.apple.com/us/app/macpacker/id6473273874");
    }
  });

  it("puts the DMG, ZIP, Homebrew and GitHub Releases in the download band", async () => {
    await renderEnPage();
    const get = document.getElementById("get")!;
    expect(get.querySelector(`a[href="${releaseFixture.latestDmgUrl}"]`)).toHaveTextContent(en.home.dmg);
    expect(get.querySelector(`a[href="${releaseFixture.latestZipUrl}"]`)).toHaveTextContent(en.hero.zipCta);
    expect(get.querySelector(`a[href="${RELEASES_URL}"]`)).toHaveTextContent(en.home.githubReleases);
    expect(screen.getAllByText("brew").length).toBeGreaterThan(0);
    expect(screen.getAllByText("--cask").length).toBeGreaterThan(0);
  });
});

describe("English page - plausible download events", () => {
  it.each(["dmg", "zip", "brew", "appstore", "github"])(
    "tags a %s CTA with the Download event classes",
    async (method) => {
      const { container } = await renderEnPage();
      const tagged = container.querySelectorAll(
        `.plausible-event-name\\=Download.plausible-event-method\\=${method}`,
      );
      expect(tagged.length).toBeGreaterThan(0);
    },
  );
});

describe("English page - sections", () => {
  it("renders the numbered sections in order", async () => {
    const { container } = await renderEnPage();
    const ids = [...container.querySelectorAll("main section[id]")].map((s) => s.id);
    expect(ids).toEqual(["formats", "integrity", "automation", "fidelity", "lab", "open-source", "releases", "specs", "faq", "get"]);
    for (const title of [en.home.integrityTitle, en.home.automationTitle, en.home.fidelityTitle, en.lab.title, en.home.ossTitle]) {
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    }
  });

  it("draws the comparison bars from the matrix, MacPacker first", async () => {
    const { container } = await renderEnPage();
    const bars = [...container.querySelectorAll(".mp-bar")];
    expect(bars).toHaveLength(5);
    expect(bars[0]).toHaveClass("mp-me");
  });

  it("lists the releases from the changelog with their dates", async () => {
    await renderEnPage();
    const releases = document.getElementById("releases")!;
    expect(releases).toHaveTextContent(releaseFixture.releases[0].version);
    expect(releases.querySelector('a[href="/en/changelog"]')).not.toBeNull();
  });

  it("states the format counts from the registry", async () => {
    await renderEnPage();
    expect(screen.getByText(String(formatCount))).toBeInTheDocument();
    expect(screen.getByText(`${formatCount} formats under ${extensionCount} file extensions`)).toBeInTheDocument();
    expect(linkOf(en.home.allFormats)).toHaveAttribute("href", "/en/docs");
  });

  it("lists every extension group and the 23 languages", async () => {
    await renderEnPage();
    const table = document.querySelector("#formats .mp-fmt")!;
    for (const ext of ["7z", "rar", "tar.gz", "lzma", "dmg", "iso"]) {
      expect(table).toHaveTextContent(ext);
    }
    expect(screen.getByText("Tiếng Việt")).toBeInTheDocument();
    expect(screen.getByText("繁體中文").closest("li")).toHaveAttribute("lang", "zh-Hant-TW");
  });

  it("links the donation buttons to the app's own accounts", async () => {
    await renderEnPage();
    expect(screen.getByAltText(en.home.bmcAlt).closest("a")).toHaveAttribute("href", "https://www.buymeacoffee.com/sarensw");
    expect(screen.getByLabelText(en.home.paypal)).toHaveAttribute(
      "href",
      "https://www.paypal.com/donate/?hosted_button_id=KM8GA7MJMYNQN",
    );
    expect(screen.getByLabelText(en.home.sponsorLabel)).toHaveAttribute("href", "https://github.com/sponsors/sarensw");
  });

  it("renders every FAQ item with matching FAQPage JSON-LD", async () => {
    const { container } = await renderEnPage();
    expect(container.querySelectorAll("#faq details")).toHaveLength(en.faq.items.length);
    const ld = JSON.parse(container.querySelector('#faq script[type="application/ld+json"]')?.textContent ?? "{}");
    expect(ld.mainEntity).toHaveLength(en.faq.items.length);
  });
});

describe("English page - footer", () => {
  it("links every page with the locale prefix", async () => {
    await renderEnPage();
    const footer = screen.getByRole("contentinfo");
    for (const href of ["/en/privacy", "/en/imprint", "/en/changelog", "/en/docs", "/en/press", "/en#formats", "/en/compatibilitylab", "/en#support", "/en/compare/keka"]) {
      expect(footer.querySelector(`a[href="${href}"]`)).not.toBeNull();
    }
  });

  it("renders the author name", async () => {
    await renderEnPage();
    expect(screen.getByText(en.footer.author)).toBeInTheDocument();
  });
});

describe("English changelog page", () => {
  async function renderChangelog() {
    const jsx = await ChangelogPage({ params: Promise.resolve({ locale: "en" }) });
    return render(<>{jsx}</>);
  }

  it("lists every release, newest first, with the Latest badge", async () => {
    await renderChangelog();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en.changelog.heading);
    expect(screen.getAllByText(/v0\.15\.1/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/^v0\.15$/)).toBeInTheDocument();
    expect(screen.getByText(/v0\.14\.1/)).toBeInTheDocument();
    expect(screen.getByText(en.changelog.latestBadge)).toBeInTheDocument();
  });

  it("renders the coming next line", async () => {
    await renderChangelog();
    expect(screen.getByText(releaseFixture.comingNext as string)).toBeInTheDocument();
  });
});

describe("English CompatibilityLab page", () => {
  const params = Promise.resolve({ locale: "en" });

  it("states the offer, marks its place in the nav and lists what shipped", async () => {
    render(<>{await LabPage({ params })}</>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en.lab.title);
    expect(screen.getByRole("navigation").querySelector('a[aria-current="page"]')).toHaveAttribute("href", "/en/compatibilitylab");
    for (const { issue } of SHIPPED) {
      expect(screen.getByRole("link", { name: `#${issue}` })).toHaveAttribute("href", `${REPO_URL}/issues/${issue}`);
    }
  });

  it("sends the inquiry by e-mail and counts it in Plausible", async () => {
    render(<>{await LabPage({ params })}</>);
    const mail = screen.getByRole("link", { name: en.lab.mailCta });
    expect(mail.getAttribute("href")).toMatch(/^mailto:apps@sarensw\.com\?subject=/);
    expect(mail).toHaveClass("plausible-event-name=Inquiry");
  });

  it("has its own canonical and a description without placeholders", async () => {
    const meta = await labMetadata({ params });
    expect(meta.alternates?.canonical).toBe("https://macpacker.app/en/compatibilitylab");
    expect(String(meta.description)).not.toContain("{");
  });
});

// The app's "Legal Notice" button opens /imprint in every shipped version.
describe("English imprint page", () => {
  it("names the service provider", async () => {
    const jsx = await ImprintPage({ params: Promise.resolve({ locale: "en" }) });
    render(<>{jsx}</>);
    expect(screen.getByText(/Goldmühlestraße 65/)).toBeInTheDocument();
    expect(screen.getByText("DE452469174")).toBeInTheDocument();
  });
});

// PayPal's donate button returns donors to /thanks.
describe("English thanks page", () => {
  it("thanks the donor and stays out of search", async () => {
    const params = Promise.resolve({ locale: "en" });
    render(<>{await ThanksPage({ params })}</>);
    expect(screen.getByRole("heading", { level: 1, name: en.thanks.title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: en.thanks.back })).toHaveAttribute("href", "/en");
    expect((await thanksMetadata({ params })).robots).toMatchObject({ index: false });
  });
});
