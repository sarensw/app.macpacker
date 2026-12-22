import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  /** the section's number, "01" */
  n: string;
  label: string;
  tone?: "alt" | "dark";
  children: ReactNode;
}

// A numbered spec section: number and label on the left, sticky; the body on the right.
export default function Section({ id, n, label, tone, children }: SectionProps) {
  return (
    <section id={id} className={tone ? `mp-sec mp-${tone}` : "mp-sec"}>
      <div className="mp-wrap mp-grid">
        <div className="mp-sec-label">
          <span className="mp-sq" aria-hidden="true" />
          <b>{n}</b>
          <span className="mp-label">{label}</span>
        </div>
        <div className="mp-sec-body">{children}</div>
      </div>
    </section>
  );
}
