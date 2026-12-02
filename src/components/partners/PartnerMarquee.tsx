/* eslint-disable @next/next/no-img-element */
type P = { id: string; name: string; logo_url: string | null; website_url: string | null };

/** Bandeau défilant des partenaires : chaque logo mène au site du partenaire. */
export function PartnerMarquee({ partners, title = "Ils soutiennent nos événements", dark = true }: { partners: P[]; title?: string; dark?: boolean }) {
  if (!partners.length) return null;
  // On répète la liste pour remplir la largeur, puis on la double pour une boucle sans à-coup
  const base = partners.length < 6 ? Array.from({ length: Math.ceil(6 / partners.length) }, () => partners).flat() : partners;
  const loop = [...base, ...base];
  const fade = dark ? "from-[#060A17]" : "from-bg";
  return (
    <section aria-label={title} className={`relative overflow-hidden py-8 ${dark ? "border-t border-white/10 bg-[#060A17]" : ""}`}>
      <p className={`m-0 mb-5 text-center text-xs font-bold uppercase tracking-[0.22em] ${dark ? "text-[#8A97B4]" : "text-muted"}`}>{title}</p>
      <div className="relative">
        <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r ${fade} to-transparent`} />
        <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l ${fade} to-transparent`} />
        <ul className="av-marquee m-0 flex w-max list-none gap-4 p-0" style={{ animationDuration: `${Math.max(25, base.length * 4)}s` }}>
          {loop.map((p, i) => {
            const inner = (
              <span className={`group flex h-14 items-center gap-3 rounded-2xl border px-5 transition-all duration-300 ${dark ? "border-white/10 bg-white/[0.04] hover:border-white/30 hover:bg-white/10" : "border-line bg-white hover:border-primary"}`}>
                {p.logo_url && (
                  <span className="flex h-9 items-center rounded-lg bg-white px-2">
                    <img src={p.logo_url} alt="" className="max-h-7 w-auto max-w-[120px] object-contain" loading="lazy" />
                  </span>
                )}
                <span className={`whitespace-nowrap text-sm font-semibold ${dark ? "text-[#DCE3F0] group-hover:text-white" : "text-ink"}`}>{p.name}</span>
                {p.website_url && <span aria-hidden="true" className={`text-xs transition-transform group-hover:translate-x-0.5 ${dark ? "text-[#8A97B4]" : "text-muted"}`}>↗</span>}
              </span>
            );
            const hidden = i >= base.length || (partners.length < 6 && i >= partners.length);
            return (
              <li key={`${p.id}-${i}`} aria-hidden={hidden || undefined}>
                {p.website_url ? (
                  <a href={p.website_url} target="_blank" rel="noopener noreferrer sponsored" tabIndex={hidden ? -1 : undefined} aria-label={`${p.name} (site du partenaire, nouvel onglet)`}>{inner}</a>
                ) : inner}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

type PK = P & { kind?: "partner" | "sponsor" };

/** Bande fine défilante (sous le bandeau principal) : partenaires et sponsors, chacun lié à son site. */
export function PartnerStrip({ partners }: { partners: PK[] }) {
  if (!partners.length) return null;
  const base = partners.length < 8 ? Array.from({ length: Math.ceil(8 / partners.length) }, () => partners).flat() : partners;
  const loop = [...base, ...base];
  return (
    <section aria-label="Partenaires et sponsors" className="relative flex items-center overflow-hidden border-y border-white/10 bg-[rgba(6,10,23,.75)] backdrop-blur">
      <span className="relative z-20 hidden flex-none items-center gap-2 self-stretch border-r border-white/10 bg-[#060A17] px-5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B95B0] sm:flex">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />Partenaires &amp; sponsors
      </span>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#060A17] to-transparent" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#060A17] to-transparent" />
        <ul className="av-marquee m-0 flex w-max list-none items-center gap-3 p-0 py-2.5" style={{ animationDuration: `${Math.max(30, base.length * 4)}s` }}>
          {loop.map((p, i) => {
            const hidden = i >= partners.length;
            const inner = (
              <span className="group flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-4 transition-colors hover:border-white/30 hover:bg-white/10">
                <span className="flex h-8 w-14 items-center justify-center overflow-hidden rounded-full bg-white px-1.5">
                  {p.logo_url ? <img src={p.logo_url} alt="" className="max-h-6 max-w-full object-contain" loading="lazy" /> : <span className="text-[10px] font-bold text-[#0B1B33]">{p.name.slice(0, 3).toUpperCase()}</span>}
                </span>
                <span className="whitespace-nowrap text-sm font-medium text-[#DCE3F0] group-hover:text-white">{p.name}</span>
                {p.kind === "sponsor" && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">Sponsor</span>}
                {p.website_url && <span aria-hidden="true" className="text-xs text-[#8B95B0] group-hover:text-white">↗</span>}
              </span>
            );
            return (
              <li key={`${p.id}-${i}`} aria-hidden={hidden || undefined}>
                {p.website_url ? (
                  <a href={p.website_url} target="_blank" rel="noopener noreferrer sponsored" tabIndex={hidden ? -1 : undefined} aria-label={`${p.name}${p.kind === "sponsor" ? " (sponsor)" : ""} : site, nouvel onglet`} style={{ color: "inherit" }}>{inner}</a>
                ) : inner}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
