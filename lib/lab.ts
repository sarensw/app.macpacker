// CompatibilityLab in figures, for the lab page and the home page's teaser.
// The archives are MacPacker-TestArchives, a private repository: its manifest.json
// counted on 22 December 2026 (f15d085). The tests are the app's CI on main the same
// day: 1,000 in Core and 69 for the command line. Recount there before changing one.
export const LAB = {
  archives: 553,
  codePages: 40, // encodings/
  encrypted: 33, // every archive that needs a password
  damaged: 9, // damaged/, and a cut-off LZH
  tests: 1000, // at least
  counted: "2026-12-22",
};

// The corpus by folder: the hard cases, then the rest in one line.
export const CORPUS = [
  { dir: "defaultArchives", count: 142 },
  { dir: "encodings", count: 40 },
  { dir: "zip", count: 38 },
  { dir: "alternative-extensions", count: 24 },
  { dir: "rar", count: 22 },
  { dir: "lha_lzh", count: 17 },
  { dir: "zip-packages", count: 16 },
  { dir: "password", count: 15 },
  { dir: "sevenzip", count: 13 },
  { dir: "damaged", count: 8 },
  { dir: "lrzip", count: 7 },
  { dir: "archivers", count: 5 },
  { dir: "nested", count: 5 },
] as const;
export const CORPUS_REST = { folders: 57, count: 201 };

// The tools the lab's archives were made with.
export const MAKERS = [
  "Finder", "ditto", "Info-ZIP", "Keka", "7-Zip", "WinAce", "WinISO", "dpkg-deb", "fpm", "zip.js",
  "ZipStreamer", "Python zipfile", "WinRAR", "makecab", "Inno Setup", "StuffIt", "lrzip",
];

// Formats and files people asked MacPacker to open, as GitHub issues: asked, closed.
export const SHIPPED = [
  { issue: 9, key: "lha", asked: "2025-08-04", closed: "2025-09-07" },
  { issue: 38, key: "chinese", asked: "2025-11-11", closed: "2025-11-12" },
  { issue: 41, key: "vhdx", asked: "2025-11-12", closed: "2026-01-16" },
  { issue: 187, key: "comics", asked: "2026-08-18", closed: "2026-08-19" },
  { issue: 306, key: "folders", asked: "2026-10-05", closed: "2026-10-14" },
] as const;

// Still open: DAR, the Disk ARchive format, and ESD, Windows' compressed install images.
export const OPEN_REQUESTS = { dar: 276, esd: 379 };
