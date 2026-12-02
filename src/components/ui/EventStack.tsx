"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type StackItem = { image: string; title: string; href: string; badge?: string; price?: number; meta?: string };

const INTERVAL = 5000;

/**
 * Pile de cartes qui défile : la carte de devant montre l'événement (image, titre, prix),
 * deux cartes inclinées dépassent derrière. Bouton « suivant », barres de progression,
 * glisser au doigt, pause au survol.
 */
export function EventStack({ items }: { items: StackItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const n = items.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(i + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, n, paused, go]);

  if (!n) return null;

  // Position de chaque carte dans la pile : 0 = devant, 1 et 2 = derrière, la dernière vient de partir
  const place = (offset: number) => {
    if (offset === 0) return { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1, zIndex: 30 };
    if (offset === 1) return { transform: "translate(18px,22px) rotate(4deg) scale(.96)", opacity: 1, zIndex: 20 };
    if (offset === 2) return { transform: "translate(36px,44px) rotate(8deg) scale(.92)", opacity: 1, zIndex: 10 };
    if (offset === n - 1 && n > 3) return { transform: "translate(-55%,6%) rotate(-14deg) scale(.9)", opacity: 0, zIndex: 40 };
    return { transform: "translate(36px,44px) rotate(8deg) scale(.9)", opacity: 0, zIndex: 0 };
  };

  return (
    <div
      className="relative h-full w-full"
      aria-roledescription="carrousel"
      aria-label="Événements à la une"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        if (startX.current == null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
      }}
    >
      <div className="absolute inset-0 right-10 bottom-12">
        {items.map((it, k) => {
          const offset = (k - i + n) % n;
          const front = offset === 0;
          const style = place(offset);
          return (
            <div
              key={it.href + k}
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${k + 1} sur ${n} : ${it.title}`}
              aria-hidden={!front}
              className="absolute inset-0 overflow-hidden rounded-[28px] border border-white/10 shadow-[0_40px_80px_-20px_rgba(0,0,0,.75)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ ...style, transformOrigin: "50% 100%", pointerEvents: front ? "auto" : "none" }}
            >
              <img src={it.image} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover ${front ? "av-kenburns" : ""}`} />
              {/* Les cartes du fond sont voilées pour laisser la vedette à celle de devant */}
              <span aria-hidden="true" className={`absolute inset-0 transition-colors duration-700 ${front ? "bg-gradient-to-t from-[rgba(5,8,22,.85)] via-[rgba(5,8,22,.1)] to-transparent" : offset === 1 ? "bg-[rgba(226,232,240,.92)]" : "bg-[rgba(148,163,184,.95)]"}`} />
              {front && (
                <>
                  <div className="absolute inset-x-0 top-4 flex justify-center gap-1.5" aria-hidden="true">
                    {items.map((_, d) => (
                      <span key={d} className="relative h-1 w-7 overflow-hidden rounded-full bg-white/35">
                        {d === i && <span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 rounded-full bg-white" style={paused ? { width: "100%" } : { animation: `av-grow-full ${INTERVAL}ms linear both` }} />}
                        {d < i && <span className="absolute inset-0 rounded-full bg-white/80" />}
                      </span>
                    ))}
                  </div>
                  {!!it.price && (
                    <div className="av-glass absolute right-4 top-10 rounded-2xl px-3.5 py-2.5 text-center shadow-xl">
                      <div className="font-mono text-xl font-bold leading-none">{it.price} F</div>
                      <div className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#8B95B0]">PAR VOTE</div>
                    </div>
                  )}
                  <div key={i} className="absolute inset-x-6 bottom-6 flex flex-col gap-2">
                    {it.badge && <span className="av-fade-up self-start rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wide text-white backdrop-blur">{it.badge}</span>}
                    <h3 className="av-fade-up m-0 text-[clamp(20px,2.2vw,26px)] font-bold leading-tight text-white" style={{ "--av-delay": ".08s" } as React.CSSProperties}>{it.title}</h3>
                    {it.meta && <p className="av-fade-up m-0 text-sm text-[#CBD5E1]" style={{ "--av-delay": ".14s" } as React.CSSProperties}>{it.meta}</p>}
                    <Link href={it.href} className="av-btn av-fade-up mt-1 self-start rounded-xl bg-white px-4 py-2 text-sm font-bold" style={{ "--av-delay": ".2s", color: "#0B1B33" } as React.CSSProperties}>
                      Voir l&apos;événement →
                    </Link>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <button
          type="button"
          onClick={() => go(i + 1)}
          aria-label="Événement suivant"
          className="av-btn absolute right-0 top-[38%] z-40 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_15px_35px_rgba(0,0,0,.45)] transition-transform hover:scale-105"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      )}
    </div>
  );
}
