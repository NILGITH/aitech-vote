"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type SlideItem = { image: string; title: string; text?: string; cta_label?: string; cta_href?: string; badge?: string; meta?: string };

/**
 * Diaporama plein format : défilement automatique, flèches, points avec barre de progression,
 * glisser au doigt, clavier. Se met en pause au survol et quand l'onglet est masqué.
 */
export function Slider({ slides, interval = 6000, height = "clamp(320px, 52vw, 520px)", label = "Diaporama" }: { slides: SlideItem[]; interval?: number; height?: string; label?: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setTimeout(() => go(i + 1), interval);
    return () => clearTimeout(t);
  }, [i, n, paused, interval, go]);

  useEffect(() => {
    const vis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  if (!n) return null;
  return (
    <section
      aria-roledescription="carrousel"
      aria-label={label}
      className="group/slider relative overflow-hidden bg-ink text-white"
      style={{ height }}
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
      {slides.map((s, k) => {
        const active = k === i;
        return (
          <div
            key={k}
            role="group"
            aria-roledescription="diapositive"
            aria-label={`${k + 1} sur ${n}`}
            aria-hidden={!active}
            className="absolute inset-0 transition-opacity duration-1000 ease-out"
            style={{ opacity: active ? 1 : 0, zIndex: active ? 2 : 1 }}
          >
            <img src={s.image} alt="" className={`absolute inset-0 h-full w-full object-cover ${active ? "av-kenburns" : ""}`} loading={k === 0 ? "eager" : "lazy"} draggable={false} />
            <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(11,27,51,.92) 0%, rgba(11,27,51,.65) 45%, rgba(11,27,51,.1) 100%)" }} />
            {active && (
              <div className="relative mx-auto flex h-full max-w-[1240px] flex-col justify-center gap-4 px-5 pb-10">
                {s.badge && <span className="av-fade-up self-start rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold tracking-wide backdrop-blur">{s.badge}</span>}
                <h2 className="av-fade-up m-0 max-w-[680px] text-[clamp(28px,4.6vw,52px)] font-extrabold leading-[1.08]" style={{ "--av-delay": ".1s" } as React.CSSProperties}>{s.title}</h2>
                {s.text && <p className="av-fade-up m-0 max-w-[560px] text-[clamp(15px,1.8vw,18px)] leading-relaxed text-[#DCE3F0]" style={{ "--av-delay": ".2s" } as React.CSSProperties}>{s.text}</p>}
                {s.meta && <p className="av-fade-up m-0 text-sm font-semibold text-accent" style={{ "--av-delay": ".25s" } as React.CSSProperties}>{s.meta}</p>}
                {s.cta_href && (
                  <Link href={s.cta_href} className="av-btn av-fade-up mt-2 self-start rounded-xl bg-accent px-6 py-3.5 font-bold text-ink" style={{ "--av-delay": ".3s" } as React.CSSProperties}>
                    {s.cta_label || "Découvrir"}
                  </Link>
                )}
              </div>
            )}
          </div>
        );
      })}

      {n > 1 && (
        <>
          <button type="button" aria-label="Diapositive précédente" onClick={() => go(i - 1)} className="absolute left-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl backdrop-blur transition hover:bg-white/30 md:flex md:opacity-0 md:group-hover/slider:opacity-100">‹</button>
          <button type="button" aria-label="Diapositive suivante" onClick={() => go(i + 1)} className="absolute right-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl backdrop-blur transition hover:bg-white/30 md:flex md:opacity-0 md:group-hover/slider:opacity-100">›</button>
          <div className="absolute inset-x-0 bottom-5 z-10 mx-auto flex max-w-[1240px] gap-2 px-5">
            {slides.map((s, k) => (
              <button key={k} type="button" aria-label={`Aller à la diapositive ${k + 1} : ${s.title}`} aria-current={k === i} onClick={() => go(k)} className="relative h-1.5 w-10 overflow-hidden rounded-full bg-white/30 sm:w-14">
                {k === i && (
                  <span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: paused ? "100%" : undefined, animation: paused ? undefined : `av-grow-full ${interval}ms linear both` }} />
                )}
                {k < i && <span className="absolute inset-0 rounded-full bg-white/70" />}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/** Petit diaporama d'images (galerie d'un candidat) avec vignettes. */
export function Gallery({ images, alt, interval = 3500 }: { images: string[]; alt: string; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = images.length;
  const startX = useRef<number | null>(null);
  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((i + 1) % n), interval);
    return () => clearTimeout(t);
  }, [i, n, paused, interval]);
  if (!n) return null;
  return (
    <div className="flex flex-col gap-2.5" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-[var(--av-radius)] bg-[#EEF1F6] shadow-[0_20px_40px_rgba(11,27,51,.12)]"
        aria-roledescription="carrousel"
        aria-label={`Photos de ${alt}`}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (startX.current == null) return;
          const dx = e.clientX - startX.current; startX.current = null;
          if (Math.abs(dx) > 40) setI(((dx < 0 ? i + 1 : i - 1) + n) % n);
        }}
      >
        {images.map((src, k) => (
          <img key={src + k} src={src} alt={k === i ? `${alt}, photo ${k + 1} sur ${n}` : ""} aria-hidden={k !== i} draggable={false}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${k === i ? "scale-100 opacity-100" : "scale-105 opacity-0"}`} />
        ))}
        {n > 1 && (
          <>
            <button type="button" aria-label="Photo précédente" onClick={() => setI((i - 1 + n) % n)} className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl font-bold text-ink shadow">‹</button>
            <button type="button" aria-label="Photo suivante" onClick={() => setI((i + 1) % n)} className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl font-bold text-ink shadow">›</button>
            <span className="absolute bottom-2 right-2 rounded-md bg-[rgba(11,27,51,.7)] px-2 py-0.5 text-xs font-bold text-white">{i + 1} / {n}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((src, k) => (
            <button key={src + k} type="button" aria-label={`Afficher la photo ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}
              className={`aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${k === i ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Images qui défilent en fondu dans une carte (sans contrôles). */
export function CrossFade({ images, interval = 3200, offset = 0, className = "" }: { images: string[]; interval?: number; offset?: number; className?: string }) {
  const [i, setI] = useState(0);
  const n = images.length;
  useEffect(() => {
    if (n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => { setI(1 % n); timer = setInterval(() => setI((x) => (x + 1) % n), interval); }, interval + offset);
    return () => { clearTimeout(start); if (timer) clearInterval(timer); };
  }, [n, interval, offset]);
  return (
    <>
      {images.map((src, k) => (
        <img key={src + k} src={src} alt="" loading="lazy" draggable={false}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${k === i ? "opacity-100" : "opacity-0"} ${className}`} />
      ))}
      {n > 1 && (
        <span className="absolute bottom-3 left-3 flex gap-1">
          {images.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? "w-4 bg-white" : "w-1.5 bg-white/60"}`} />)}
        </span>
      )}
    </>
  );
}
