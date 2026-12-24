import { describe, it, expect } from "vitest";
import { buildLlmsTxt, buildLlmsFullTxt } from "@/lib/llms";
import { getAllFormatSlugs } from "@/lib/formats";
import { getCompetitorSlugs, getPairComparison } from "@/lib/compare";
import { SITE_URL } from "@/lib/seo";
import { writeExtensions } from "@/lib/format-chips";
import { releaseFixture } from "./fixtures/release";

describe("llms.txt builders", () => {
  it("llms.txt reflects the live version and download URLs", () => {
    const txt = buildLlmsTxt(releaseFixture);
    expect(txt).toContain(`Version: ${releaseFixture.latestVersion} (latest)`);
    expect(txt).toContain(releaseFixture.latestDmgUrl);
    expect(txt).toContain(releaseFixture.latestZipUrl);
    expect(txt).toContain("https://macpacker.app/llms-full.txt");
    // llmstxt.org file lists are markdown links; checkers reject a file without any
    expect(txt).toContain(`- [Docs index](${SITE_URL}/en/docs)`);
  });

  it("llms-full.txt contains every format guide with its canonical URL", () => {
    const txt = buildLlmsFullTxt(releaseFixture);
    for (const slug of getAllFormatSlugs()) {
      expect(txt).toContain(`https://macpacker.app/en/docs/${slug}`);
    }
    expect(txt).toContain("Q: Is MacPacker free?");
  });

  it("llms-full.txt carries the comparison matrix for the hub and every head-to-head", () => {
    const txt = buildLlmsFullTxt(releaseFixture);

    expect(txt).toContain(`${SITE_URL}/en/compare`);
    for (const slug of getCompetitorSlugs()) {
      expect(txt).toContain(`${SITE_URL}/en/compare/${slug}`);
      const name = getPairComparison("en", slug)!.competitor.name;
      expect(txt).toContain(`### MacPacker vs ${name}`);
    }

    // Rows are stated as read/write per app, not as glyphs.
    expect(txt).toContain("MacPacker yes/yes");
    expect(txt).not.toMatch(/[●◑○]/);
  });

  it("states what MacPacker writes, in the matrix and the format list", () => {
    const full = buildLlmsFullTxt(releaseFixture);
    // Only the ZIP and 7z rows may say that MacPacker writes the format.
    const written = [...full.matchAll(/^(.+?) \(.*?\): MacPacker \w+\/(?:yes|partial)/gm)].map((m) => m[1]);
    expect(new Set(written)).toEqual(new Set(["ZIP", "7z"]));
    expect(full).toMatch(/^Brotli \(\.br\): MacPacker no\/no/m);
    expect(full).not.toMatch(/writes ZIP only/);
    expect(buildLlmsTxt(releaseFixture)).toContain(`Creates (${writeExtensions.length}): zip, 7z. Edits both`);
  });
});
