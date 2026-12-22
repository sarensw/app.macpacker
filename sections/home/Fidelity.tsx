import type { Translations } from "@/lib/i18n";
import { issueUrl } from "@/lib/links";
import Section from "@/components/Section";
import RichText from "@/components/RichText";

// The hard cases archivers differ in, each one a fixed issue of the app's.
const CASES = [
  { id: "exec", issues: [243] },
  { id: "signed", issues: [175, 189] },
  { id: "forks", issues: [189, 216] },
  { id: "encodings", issues: [373] },
  { id: "zip64", issues: [348] },
  { id: "folders", issues: [306] },
  { id: "stored", issues: [336] },
  { id: "overwrite", issues: [371] },
  { id: "windows", issues: [236] },
] as const;

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Fidelity({ t }: { t: Translations }) {
  const h = t.home;

  return (
    <Section id="fidelity" n="04" label={h.fidelityLabel}>
      <h2>{h.fidelityTitle}</h2>
      <p className="mp-sec-lead">{h.fidelityLead}</p>
      <table className="mp-fid">
        <thead>
          <tr>
            <th scope="col">{h.fidCase}</th>
            <th scope="col">{h.fidResult}</th>
            <th scope="col">{h.fidIssue}</th>
          </tr>
        </thead>
        <tbody>
          {CASES.map(({ id, issues }) => (
            <tr key={id}>
              <td><RichText text={h.fid[id].case} /></td>
              <td><RichText text={h.fid[id].result} /></td>
              <td>
                {issues.map((n) => (
                  <a key={n} href={issueUrl(n)} {...external}>
                    #{n}
                  </a>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
