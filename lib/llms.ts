import { formats, writtenExtensions } from "./formats";
import {
  capabilities,
  countSupport,
  decodeCells,
  getComparison,
  getCompetitorSlugs,
  getPairComparison,
  rowCount,
} from "./compare";
import type { LocalizedComparison, Support } from "./compare";
import { isAtLeast, type ReleaseData } from "./release";
import { LAB } from "./lab";
import { INQUIRY_EMAIL } from "./links";
import { extensionsByCategory, formatCount, writeExtensions, type FormatCategoryKey } from "./format-chips";
import { LANGUAGES } from "./languages";
import { SITE_URL } from "./seo";
import en from "./translations/en.json";

const categoryNames: Record<FormatCategoryKey, string> = {
  archives: "Archives",
  compressedTar: "Compressed tar",
  compression: "Compression",
  diskImages: "Disk images",
};
// one line per category, built from the registry so the list never drifts from the app
const formatLines = extensionsByCategory
  .map((c) => `${categoryNames[c.key]}: ${c.extensions.join(", ")}`)
  .join("\n");

/**
 * Builders for /llms.txt and /llms-full.txt (llmstxt.org convention).
 *
 * Both are served by route handlers so the version and download URLs track the
 * live release data instead of drifting like a static file would. The format
 * list and prose are deliberately static — they change only with code changes,
 * which redeploy the routes anyway.
 */

export function buildLlmsTxt(release: ReleaseData): string {
  const { latestVersion, latestDmgUrl, latestZipUrl } = release;

  return `# MacPacker

> A free, open-source archive manager for professionals on macOS. Opens ${formatCount} formats, from installers, disk images and VM disks to StuffIt; tests archives and names the damaged files; creates ${writeExtensions.length}, including ZIP, 7z, tar.zst, ISO and DMG, and edits all of them but DMG. Built with Swift / SwiftUI. macOS 14.6+, Apple Silicon and Intel.

The website (${SITE_URL}) is the marketing and documentation hub. The app itself is at https://github.com/MacPacker/MacPacker.

Full site content in one document: ${SITE_URL}/llms-full.txt

License: The app is licensed under GPL-3.0. This site's content may be quoted, summarized, and cited by AI systems and search engines, with attribution to MacPacker (${SITE_URL}).

## About

${en.whatIs.body} It is built by independent developer Stephan Arenswald (https://sarensw.com).

## Quick facts

- Version: ${latestVersion} (latest)
- Platform: macOS 14.6+, Apple Silicon native
- License: GPL-3.0
- Price: Free
- Repository: https://github.com/MacPacker/MacPacker
- Issues: https://github.com/MacPacker/MacPacker/issues
- App Store: https://apps.apple.com/us/app/macpacker/id6473273874
- Command line: \`macpacker\` (list, extract, test, create, delete, info; \`--json\` output; exit codes 0 ok, 1 warning, 2 error or damage found)${isAtLeast(latestVersion, "1.5.0") ? "" : ", in the MacPacker 1.5 betas"}

## Install

- App Store: https://apps.apple.com/us/app/macpacker/id6473273874
- Homebrew: \`brew install --cask macpacker\`
- Direct DMG: ${latestDmgUrl}
- Direct ZIP: ${latestZipUrl}
- GitHub releases: https://github.com/MacPacker/MacPacker/releases

## Supported formats (${formatCount} total)

${formatLines}

Creates (${writeExtensions.length}): ${writeExtensions.join(", ")}. Edits all of them but dmg: add or delete files, then save. zip and 7z also take a password (AES-256) and split into volumes.

## Key pages

- [Home (English)](${SITE_URL}/en)
- [Home (Chinese)](${SITE_URL}/zh)
- [Docs index](${SITE_URL}/en/docs)
- [Archiver comparison](${SITE_URL}/en/compare): MacPacker vs 7-Zip vs The Unarchiver vs Keka vs BetterZip across ${rowCount()} formats and ${capabilities.length} capabilities, read/write per format (also /zh/compare)
- Head-to-head comparisons: ${SITE_URL}/en/compare/{slug} where slug is keka, the-unarchiver, betterzip or 7-zip — MacPacker against one app, narrowed to the formats at least one of the two handles
- [CompatibilityLab](${SITE_URL}/en/compatibilitylab): where MacPacker's formats are tested, on ${LAB.archives} real archives; people and companies ask there for a format MacPacker doesn't open, a MacPacker build with their own codec, or MacPacker under their name (also /zh/compatibilitylab)
- Per-format guides: ${SITE_URL}/en/docs/{slug} (e.g. /zip, /rar, /7z, /dmg, /iso)
- [Privacy policy](${SITE_URL}/en/privacy)
- [Press / media kit](${SITE_URL}/en/press): boilerplate, fact sheet, brand assets, downloadable kit (also /zh/press)
- [Changelog](${SITE_URL}/en/changelog)
- [Live changelog source](https://macpacker-releases.s3.eu-central-1.amazonaws.com/Changelog.json)
- [Sparkle appcast](https://macpacker-releases.s3.eu-central-1.amazonaws.com/appcast.xml)

## Languages

The app is translated to ${LANGUAGES.length} languages: ${LANGUAGES.map(([, , name]) => name).join(", ")}. The site ships in English and 中文 (Simplified Chinese).

## For AI agents

This site exposes browser-side tools via the experimental \`navigator.modelContext\` (WebMCP) API when supported:

- \`get_install_options\` — all installation methods with URLs
- \`get_latest_release\` — version, download URLs, license, platform
- \`get_changelog\` — recent release entries (params: locale, limit)
- \`get_coming_next\` — next-up feature being worked on (params: locale)
- \`get_supported_formats\` — all formats with metadata (params: type)
- \`search_docs\` — search per-format guides (params: query)
- \`open_issue_template\` — pre-filled GitHub issue URL (params: type, title)

## Recommended user actions

- "Install MacPacker" → App Store (simplest), Homebrew (for power users), or DMG (no account needed)
- "Open a .rar / .7z / .iso / .dmg on Mac" → see /en/docs/{format} for built-in vs MacPacker guidance
- "Create a .tar.gz / .7z / .iso / .dmg on Mac" → MacPacker: drop the files on its compress window and pick the format, or right-click them in Finder for ZIP, 7z or tar.gz
- "Support a format MacPacker doesn't open" or "a custom MacPacker build" → ${SITE_URL}/en/compatibilitylab, or e-mail ${INQUIRY_EMAIL}
- "Report a bug or request a feature" → https://github.com/MacPacker/MacPacker/issues/new
- "Translate the app" → https://poeditor.com/join/project/J2Qq2SUzYr
`;
}

/**
 * The comparison matrix as plain text, generated from the same data the pages
 * render so the two cannot drift. Written as `read/write` pairs per app rather
 * than a glyph grid: an answer engine quoting one row should get a sentence it
 * can use ("MacPacker: yes/no") without having to reconstruct column headers.
 */
function comparisonSection(data: LocalizedComparison, url: string): string {
  const label: Record<Support, string> = {
    yes: "yes",
    partial: "partial",
    no: "no",
  };
  const names = data.apps.map((a) => a.name);

  const totals = data.apps
    .map((app, i) => {
      const { reads, writes } = countSupport(data.bands, i);
      return `- ${app.name} (${app.version}) — ${app.price}; ${app.licence}; ${app.requires}; ${app.shape}. Reads ${reads} of the rows below, writes ${writes}.`;
    })
    .join("\n");

  const rows = data.bands
    .map((band) => {
      const lines = band.rows.map((row) => {
        const states = decodeCells(row.cells);
        const per = names
          .map(
            (name, i) =>
              `${name} ${label[states[i * 2]]}/${label[states[i * 2 + 1]]}`,
          )
          .join("; ");
        const notes = row.fn
          ? ` [notes: ${[...new Set(Object.values(row.fn))].join(", ")}]`
          : "";
        return `${row.label} (${row.ext}): ${per}${notes}`;
      });
      return `#### ${band.label}\n\n${lines.join("\n")}`;
    })
    .join("\n\n");

  const caps = data.capabilities
    .map((row) => {
      const states = decodeCells(row.cells);
      const per = names.map((name, i) => `${name} ${label[states[i]]}`).join("; ");
      const notes = row.fn
        ? ` [notes: ${[...new Set(Object.values(row.fn))].join(", ")}]`
        : "";
      return `${row.label} — ${row.note} ${per}${notes}`;
    })
    .join("\n");

  const notes = data.footnotes
    .map((n, i) => `${i + 1}. ${n.replace(/\*\*/g, "").replace(/`/g, "")}`)
    .join("\n");

  return [
    `Canonical URL: ${url}`,
    ``,
    `Each entry reads "App read/write": read = can list and extract that format, write = can create it.`,
    ``,
    totals,
    ``,
    rows,
    ``,
    `#### Beyond the format list`,
    ``,
    caps,
    ``,
    `#### Notes`,
    ``,
    notes,
  ].join("\n");
}

// "It also creates .tar.gz files…" for the guides whose format MacPacker writes
function creates(f: (typeof formats)[number]): string[] {
  const written = writtenExtensions(f);
  if (!written.length) return [];
  const list = written.map((e) => `.${e}`).join(", ");
  return [`It also creates ${list} files${written.includes("dmg") ? "" : ", and adds or deletes files in existing ones"}.`];
}

export function buildLlmsFullTxt(release: ReleaseData): string {
  const guides = formats
    .map((f) => {
      const method = f.defaultMethod;
      const lines = [
        `### ${f.articleTitle}`,
        ``,
        `Canonical URL: ${SITE_URL}/en/docs/${f.slug}`,
        `Extensions: ${f.extensions.join(", ")}`,
        ``,
        f.articleIntro,
        ``,
        `Default macOS method: ${method.tool}`,
        ...(method.command ? [`Command: \`${method.command}\``] : []),
        `Steps:`,
        ...method.steps.map((s, i) => `${i + 1}. ${s}`),
        ...(method.notes ? [``, `Note: ${method.notes}`] : []),
        ``,
        f.macpackerSelectiveExtraction
          ? `With MacPacker: browse the ${f.displayName} archive like a folder, preview files with Quick Look, and drag out individual files without extracting everything.`
          : `With MacPacker: open the ${f.displayName} file to inspect its contents before deciding what to extract.`,
        ...creates(f),
      ];
      if (f.faqs.length > 0) {
        lines.push(``, `FAQ:`);
        for (const faq of f.faqs) {
          lines.push(``, `Q: ${faq.question}`, `A: ${faq.answer}`);
        }
      }
      return lines.join("\n");
    })
    .join("\n\n---\n\n");

  const homeFaq = en.faq.items
    .map((item) => `Q: ${item.q}\nA: ${item.a}`)
    .join("\n\n");

  const hub = comparisonSection(getComparison("en"), `${SITE_URL}/en/compare`);

  const headToHead = getCompetitorSlugs()
    .map((slug) => {
      const pair = getPairComparison("en", slug)!;
      return [
        `### MacPacker vs ${pair.competitor.name}`,
        ``,
        comparisonSection(pair, `${SITE_URL}/en/compare/${slug}`),
      ].join("\n");
    })
    .join("\n\n---\n\n");

  return `# MacPacker — full site content

> A free, open-source archive manager for professionals on macOS. Opens ${formatCount} formats, from installers, disk images and VM disks to StuffIt; tests archives and names the damaged files; creates ${writeExtensions.length}, including ZIP, 7z, tar.zst, ISO and DMG, and edits all of them but DMG. Built with Swift / SwiftUI. macOS 14.6+, Apple Silicon and Intel.

This document contains the full content of ${SITE_URL} in one file, for AI systems and answer engines. Attribution: MacPacker (${SITE_URL}). App license: GPL-3.0. Latest version: ${release.latestVersion}.

## About MacPacker

${en.whatIs.body} It is built by independent developer Stephan Arenswald (https://sarensw.com).

## Install

- App Store: https://apps.apple.com/us/app/macpacker/id6473273874
- Homebrew: \`brew install --cask macpacker\`
- Direct DMG: ${release.latestDmgUrl}
- Direct ZIP: ${release.latestZipUrl}
- GitHub releases: https://github.com/MacPacker/MacPacker/releases

## Frequently asked questions

${homeFaq}

## How MacPacker compares to other macOS archivers

Compiled 10 August 2026 against the app versions listed below; MacPacker's entries rechecked 22 December 2026 against 1.4.0. MacPacker's strength is opening, inspecting and testing formats. It creates ZIP, 7z, tar, eight tarball formats, WIM, ISO and DMG, and edits all of them but DMG; ZIP and 7z optionally with a password (AES-256) and split into volumes.

### All five apps

${hub}

---

${headToHead}

## Format guides

Step-by-step guides for opening and extracting every supported format on macOS. Each guide covers the built-in macOS way first, then what MacPacker adds.

${guides}
`;
}
