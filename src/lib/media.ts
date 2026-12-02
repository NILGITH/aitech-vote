/** N'accepte que les images de notre stockage, des visuels de démo ou des liens https. */
export function safeImageUrl(v: unknown): string | null {
  const s = typeof v === "string" ? v.trim() : "";
  if (!s) return null;
  if (s.startsWith("/demo/") && !s.includes("..")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Galerie postée en JSON par GalleryUpload : 3 images maximum. */
export function parseGallery(v: unknown, max = 3): string[] {
  try {
    const arr = JSON.parse(String(v ?? "[]"));
    return Array.isArray(arr) ? arr.map(safeImageUrl).filter((x): x is string => !!x).slice(0, max) : [];
  } catch {
    return [];
  }
}
