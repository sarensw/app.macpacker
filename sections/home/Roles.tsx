import type { Translations } from "@/lib/i18n";

// Who it is for: the visitor finds themselves, with the extensions they work with.
// .lzx and .sitx stay out until 1.5: 1.4 doesn't open every Amiga LZX, nor StuffIt 7's .sitx.
const ROLES = [
  { id: "dev", exts: ".tar.zst .tar.xz .7z .jar .apk .ipa .deb .rpm" },
  { id: "admin", exts: ".pkg .xar .dmg .iso .msi .cab .exe" },
  { id: "vm", exts: ".vmdk .vhdx .vhd .qcow2 .vdi .wim .squashfs" },
  { id: "archive", exts: ".sit .sea .lha .lzh .arj .Z · GBK Big5 Shift-JIS CP866" },
] as const;

export default function Roles({ t }: { t: Translations }) {
  const roles = t.home.roles;

  return (
    <section className="mp-wrap" aria-label={t.home.rolesLabel}>
      <div className="mp-roles">
        {ROLES.map(({ id, exts }) => (
          <div className="mp-role" key={id}>
            <span className="mp-label">{roles[id].label}</span>
            <h3>{roles[id].title}</h3>
            <p>{roles[id].body}</p>
            <div className="mp-exts">{exts}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
