import type { Translations } from "@/lib/i18n";
import Section from "@/components/Section";

interface AutomationProps {
  t: Translations;
  /** the command-line tool is in a beta, not a release yet */
  cliBeta: boolean;
}

// The macpacker tool as it is (MacPacker#480): its commands, its 7-Zip-style short forms,
// its exit codes. Then where else MacPacker works without its window.
export default function Automation({ t, cliBeta }: AutomationProps) {
  const h = t.home;
  const exits = [
    ["0", h.exit0],
    ["1", h.exit1],
    ["2", h.exit2],
    ["7", h.exit7],
    ["255", h.exit255],
  ];
  const ints = ["finder", "services", "quicklook", "agents"] as const;

  return (
    <Section id="automation" n="03" label={h.automationLabel} tone="dark">
      <h2>{h.automationTitle}</h2>
      <p className="mp-sec-lead">
        {h.automationLead}
        {cliBeta && ` ${h.automationBeta}`}
      </p>
      <div className="mp-codes">
        <div className="mp-term">
          <div className="mp-term-bar">
            <i /><i /><i />
            <span>zsh — ~/ci</span>
            {cliBeta && <b className="mp-tag">{h.cliBeta}</b>}
          </div>
          <pre>
            <span className="mp-t-p">$</span> <span className="mp-t-c">macpacker extract release.tar.zst -o ./build</span>
            {"\n\n"}<span className="mp-t-p">$</span> <span className="mp-t-c">macpacker test backups/*.7z --json &gt; report.json</span>
            {"\n"}<span className="mp-t-p">$</span> <span className="mp-t-c">echo $?</span>
            {"\n"}2
            {"\n"}<span className="mp-t-p">$</span> <span className="mp-t-c">jq -r &apos;.[] | select(.result != &quot;ok&quot;) | .archive&apos; report.json</span>
            {"\n"}/Users/ci/backups/2019.7z
            {"\n\n"}<span className="mp-t-p">$</span> <span className="mp-t-c">macpacker create dist.7z build/ --volume-size 2g --ask-password</span>
            {"\n"}<span className="mp-t-p">$</span> <span className="mp-t-c">macpacker x photos.zip -oPhotos -y</span>
          </pre>
        </div>
        <div>
          <span className="mp-label">{h.exitLabel}</span>
          <dl className="mp-exit">
            {exits.map(([code, meaning]) => (
              <div key={code}>
                <dt>{code}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
          <p className="mp-foot">{h.cliInstall}</p>
        </div>
      </div>
      <div className="mp-ints">
        {ints.map((id) => (
          <div className="mp-int" key={id}>
            <span className="mp-label">
              {h.ints[id].label}
              {id === "agents" && cliBeta && <> <b className="mp-tag">{h.cliBeta}</b></>}
            </span>
            <h3>{h.ints[id].title}</h3>
            <p>{h.ints[id].body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
