"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";

type Scope = "site" | "event" | "candidate" | "draft";

async function send(file: File, scope: Scope, eventId?: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("scope", scope);
  if (eventId) fd.append("eventId", eventId);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "L'envoi a échoué.");
  return data.url as string;
}

function Drop({ onFiles, busy, children, className = "" }: { onFiles: (f: File[]) => void; busy: boolean; children: React.ReactNode; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !busy && input.current?.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles(Array.from(e.dataTransfer.files)); }}
      className={`relative flex cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed text-center transition-colors ${over ? "border-primary bg-[#E8F0FD]" : "border-[#CBD3E1] bg-[#F7F9FC] hover:border-primary"} ${className}`}
    >
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="sr-only" tabIndex={-1} onChange={(e) => { onFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      {children}
      {busy && <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm font-semibold"><span className="mr-2 h-4 w-4 rounded-full border-2 border-primary border-t-transparent" style={{ animation: "av-spin .8s linear infinite" }} />Envoi…</span>}
    </div>
  );
}

/** Une image : aperçu, envoi par clic ou glisser-déposer, valeur postée dans un champ caché. */
export function ImageUpload({ name, label, defaultValue, scope, eventId, aspect = "16/9", hint }: {
  name: string; label: string; defaultValue?: string | null; scope: Scope; eventId?: string; aspect?: string; hint?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (files: File[]) => {
    if (!files[0]) return;
    setBusy(true); setErr("");
    try { setUrl(await send(files[0], scope, eventId)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col gap-1.5">
      <span className="av-label mb-0">{label}</span>
      <input type="hidden" name={name} value={url} />
      <Drop onFiles={upload} busy={busy} className="w-full" >
        <div className="w-full" style={{ aspectRatio: aspect }}>
          {url ? (
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full flex-col items-center justify-center gap-1 p-4 text-sm text-muted">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg>
              <strong className="text-ink">Choisir une image</strong>ou la glisser ici · JPG, PNG, WebP · 5 Mo max
            </span>
          )}
        </div>
      </Drop>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted">{hint}</span>
        {url && <button type="button" onClick={() => setUrl("")} className="font-semibold text-danger">Retirer l&apos;image</button>}
      </div>
      {err && <p role="alert" className="m-0 text-sm text-danger">{err}</p>}
    </div>
  );
}

/** Plusieurs images (galerie), ordre modifiable, nombre limité. Valeur postée en JSON. */
export function GalleryUpload({ name, label, defaultValue = [], scope, eventId, max = 3, hint }: {
  name: string; label: string; defaultValue?: string[]; scope: Scope; eventId?: string; max?: number; hint?: string;
}) {
  const [urls, setUrls] = useState<string[]>(defaultValue.slice(0, max));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (files: File[]) => {
    const room = max - urls.length;
    if (room <= 0) { setErr(`${max} images maximum.`); return; }
    setBusy(true); setErr("");
    try {
      const added: string[] = [];
      for (const f of files.slice(0, room)) added.push(await send(f, scope, eventId));
      setUrls((u) => [...u, ...added].slice(0, max));
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const move = (i: number, d: number) => setUrls((u) => { const n = [...u]; const j = i + d; if (j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n; });
  return (
    <div className="flex flex-col gap-1.5">
      <span className="av-label mb-0">{label}</span>
      <input type="hidden" name={name} value={JSON.stringify(urls)} />
      <div className="grid grid-cols-3 gap-2">
        {urls.map((u, i) => (
          <div key={u} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-[#F7F9FC]">
            <img src={u} alt="" className="h-full w-full object-cover" />
            <span className="absolute left-1.5 top-1.5 rounded-md bg-[rgba(11,27,51,.75)] px-1.5 text-xs font-bold text-white">{i + 1}</span>
            <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
              <button type="button" aria-label="Avancer" onClick={() => move(i, -1)} className="h-7 w-7 rounded-md bg-white/90 text-sm font-bold shadow">‹</button>
              <button type="button" aria-label="Retirer" onClick={() => setUrls((x) => x.filter((_, k) => k !== i))} className="h-7 rounded-md bg-white/90 px-2 text-xs font-bold text-danger shadow">Retirer</button>
              <button type="button" aria-label="Reculer" onClick={() => move(i, 1)} className="h-7 w-7 rounded-md bg-white/90 text-sm font-bold shadow">›</button>
            </div>
          </div>
        ))}
        {urls.length < max && (
          <Drop onFiles={upload} busy={busy} className="aspect-square">
            <span className="flex flex-col items-center gap-1 p-2 text-xs text-muted"><span className="text-2xl leading-none text-primary">+</span>Ajouter ({urls.length}/{max})</span>
          </Drop>
        )}
      </div>
      {hint && <span className="text-xs text-muted">{hint}</span>}
      {err && <p role="alert" className="m-0 text-sm text-danger">{err}</p>}
    </div>
  );
}
