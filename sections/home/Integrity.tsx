import type { Translations } from "@/lib/i18n";
import Section from "@/components/Section";

// The progress window, drawn after the app's, its verdicts in the app's own words
// (English, like the screenshots, on both locales).
const VERDICTS = [
  { ico: "zip", name: "release-1.4.0.zip", lines: [["mp-v-ok", "No errors found"]], mark: ["mp-v-ok", "✓"] },
  { ico: "7z", name: "fixtures.7z 🔒", lines: [["mp-v-ok", "No errors found"]], mark: ["mp-v-ok", "✓"] },
  { ico: "7z", name: "backup-2019.7z", lines: [["mp-v-bad", "Damaged: IMG_2231.jpg, IMG_2232.jpg"]], mark: ["mp-v-bad", "✗"] },
  {
    ico: "zip",
    name: "site-export.zip",
    lines: [["mp-v-bad", "Damaged: site-export.zip"], ["", "The archive ends early, so files may be missing."]],
    mark: ["mp-v-bad", "✗"],
  },
  { ico: "dmg", name: "Install.dmg", lines: [["mp-v-bad", "Damaged: Install.dmg"], ["", "Checksum doesn't match"]], mark: ["mp-v-bad", "✗"] },
  {
    ico: "zip",
    name: "field-recording.zip",
    lines: [["mp-v-warn", "Can't check: sound.wav"], ["", "Compression not supported"]],
    mark: ["mp-v-warn", "!"],
  },
  { ico: "vhdx", name: "win11-dev.vhdx", lines: [["mp-v-run", "Testing…"]], mark: null },
] as const;

export default function Integrity({ t }: { t: Translations }) {
  const h = t.home;
  const facts = [
    [h.checks, h.checksVal],
    [h.from, h.fromVal],
    [h.encrypted, h.encryptedVal],
    [h.honest, h.honestVal],
  ];

  return (
    <Section id="integrity" n="02" label={h.integrityLabel} tone="alt">
      <h2>{h.integrityTitle}</h2>
      <p className="mp-sec-lead">{h.integrityLead}</p>
      <div className="mp-split">
        <dl className="mp-spec">
          {facts.map(([dt, dd]) => (
            <div key={dt}>
              <dt>{dt}</dt>
              <dd>{dd}</dd>
            </div>
          ))}
        </dl>
        <div className="mp-pw" role="img" aria-label={h.pwAlt}>
          <div className="mp-pw-bar">
            <i /><i /><i />
            <span>Progress</span>
          </div>
          <ul>
            {VERDICTS.map((v) => (
              <li key={v.name}>
                <span className="mp-ico">{v.ico}</span>
                <div>
                  <b>{v.name}</b>
                  {v.lines.map(([tone, line]) => (
                    <small key={line} className={tone || undefined}>
                      {line}
                    </small>
                  ))}
                </div>
                {v.mark ? (
                  <span className={`mp-mark ${v.mark[0]}`}>{v.mark[1]}</span>
                ) : (
                  <span className="mp-prog">
                    <i />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
