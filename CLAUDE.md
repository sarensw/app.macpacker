# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository contains the marketing/landing page for **MacPacker**, a macOS archive manager app. The actual macOS app source code lives at https://github.com/MacPacker/MacPacker (Swift/SwiftUI).

## Coding Guidelines

The project is using git to have code versioning and diff available. Adjust .gitignore appropriately so that no secrets, unnecessary files or folders, depending on the used programming language are added to git.

## Architecture

Next.js 15 App Router, TypeScript, Tailwind CSS v4, deployed to Vercel. Detailed
conventions live in `.claude/rules/` (`nextjs.md`, `react.md`, `styles.md`) — read
those before non-trivial work.

- **i18n.** Everything lives under `app/[locale]/`. Locales are `en` + `zh`
  (`lib/i18n.ts`); `middleware.ts` redirects bare paths to a locale prefix via
  `Accept-Language`. UI strings are in `lib/translations/{en,zh}.json` and must keep
  **strict key parity** — enforced by `__tests__/translations.test.ts`.
- **Routes** under `app/[locale]/`: `page.tsx` (home), `compatibilitylab/` (format work on
  request, ending in an e-mail inquiry), `changelog/`, `press/`,
  `privacy/`, `imprint/`, `blog/`, `compare/` (+ `[slug]`), `docs/` (+ `docs/[slug]`), `thanks/`
  (noindex; PayPal's donate button returns donors there). `layout.tsx` sets `html lang`, fonts, JSON-LD,
  metadata, and `generateStaticParams`.
- **Server Components by default**, statically rendered (SSG/ISR, `revalidate = 3600`).
  Interactivity is isolated in small client islands under `components/client/`
  (`BrewCopyButton`, `CopyTextButton`, `LanguageSwitcher`, `WebMCP`).
  Page sections live in `sections/home/*`, numbered 01–09 through `components/Section.tsx`;
  shared UI in `components/`.
- **`lib/`** — `i18n.ts` (`fill()` puts counts into `{formats}`-style placeholders, so
  copy never states a number by hand), `release.ts` (live version + download URLs from the S3
  changelog / Sparkle appcast, with `release.fallback.json`), `links.ts` (repository,
  App Store, inquiry address, the hero's live star count), `lab.ts` (CompatibilityLab's
  figures, counted from the private corpus's manifest and the app's CI: recount there
  before changing one), `formats*.ts`,
  `format-chips.ts` (every count the site states, e.g. "51 formats under 78
  extensions", comes from here, and `writeExtensions` lists what the app creates,
  after `CompressionOptions.Format` in the app). `format-registry.json` is a copy of
  the app's `Modules/Sources/Core/Formats/Catalog.json` (id, name, kind, extensions) —
  sync it when the app adds a format. The format counts in the translations are
  plain text, and a test fails when they disagree with the registry; the write
  claims there (which formats it creates and edits) need a manual pass.
- **Home images.** `scripts/cutouts.py` cuts the window and its details out of the
  window captures in `press-kit/assets/screenshots/en/` into `public/img/en/` (used on
  both locales until Chinese captures exist); re-run it after new screenshots.
  `public/hero.png` (JSON-LD screenshot) is made from the same captures.
- **Link preview.** `public/og.jpg` and `public/og-zh.jpg` (1200×630, picked per
  locale by `ogImage()` in `lib/seo.ts`) are rendered from the FrameBeast project
  `press-kit/og.beastproj`: `framebeast build press-kit/og.beastproj --out <tmp>
  --format jpeg`, then copy `en-US/og.jpg` and `zh-Hans/og.jpg` over them.
- **Media kit.** `scripts/build-press-kit.mjs` generates the downloadable kit into
  `public/press/` (git-ignored) from the translations + `press-kit/assets/`. It runs
  on `predev`/`prebuild`, so it regenerates on every dev start and deploy.

## Development

```bash
npm run dev        # Dev server (regenerates the media kit first)
npm run build      # Production build (regenerates the media kit first)
npm run start      # Serve production build
npm test           # Vitest: translation parity, sitemap/SEO, page render
npm run press-kit  # Rebuild only the media kit into public/press/
```

## Design System

Two systems live side by side; know which one a file belongs to.

### Site chrome, home page and CompatibilityLab — `app/site.css` (use this for new marketing UI)

The header, the footer, the home page and the lab page use plain CSS in `app/site.css`,
the "pro" design: a hairline grid on white, numbered spec sections (`Section`), monospace
data, and two dark bands: the home hero, on the lab's graph paper at night, and
Automation. The lab's own hero is the same graph paper in light. The app icon's orange
is light only (bars, markers, the lab mark) and never text. Every class is prefixed
`mp-` (the services' own buttons keep theirs) so it never collides with Tailwind's
utilities: a `p-` prefix would. Tokens are plain custom properties on `:root` at the top
of the file (`--ink`, `--paper-2`, `--char`, `--grad`, `--mono`, …).

- Type: the system stack; headlines bold and tight (`clamp()` sizes in the file),
  running text 15px; `--mono` for labels, data and extensions. Chinese gets normal
  tracking and more leading (`[lang="zh"]` rules at the end of the file); a Chinese
  title may carry its own `\n` to break at a word.
- Plain headlines: say what MacPacker is and does, no wordplay. What ships only in a
  beta carries the `mp-tag` marker (the command line until 1.5.0 is the latest release).
- Download: Apple's badge, unaltered, 40px tall, beside 40px buttons; every way to get
  the app sits in the band at `#get`, where the header's Download button points.
- Official buttons stay official: Buy Me a Coffee and PayPal artwork, GitHub's Primer
  colours for Sponsor.
- The thanks page keeps the earlier "design B" look; its rules live in `app/thanks.css`,
  scoped to its `.b-page`.

### Tailwind tokens — docs, blog, compare, press, privacy, imprint

The other pages use Tailwind CSS v4 with CSS-first config: tokens in the **`@theme`
block in `app/globals.css`** (not `:root`), consumed as utility classes
(`bg-bg-page`, `text-ink-primary`, `text-accent-live`) — not raw `var(--…)`. See
`.claude/rules/styles.md`. Monochrome / near-white, green (`--color-accent-live`) as
the only accent, 0.5px hairlines, small medium-weight titles.

`--color-accent` (#D4793C amber), `--font-accent` (Newsreader italic), the
`--color-bg`/`--color-text`/`--color-border` aliases and the `.section-eyebrow` /
`.section-title` classes are **legacy**, kept only until docs/blog/privacy get a sweep.

The brand colors live in the **app icon** (`public/logo.png`, redrawn in 2026): amber
`#FD9C30` to vermilion `#F45A20`, charcoal `#242630`, on a white page. The macOS app
uses native SwiftUI/AppKit controls with no custom theme — don't infer brand colors
from the website's CSS tokens.

## Deployment

Vercel. Internal navigation is locale-prefixed (`/${locale}/blog`, `/${locale}/press`,
`/${locale}/privacy`); `middleware.ts` adds the prefix on bare paths. `prebuild`
regenerates the media kit so `public/press/` is populated in every deploy.
