// Favoritos y ofertas vistas, solo en este navegador (sin cuenta). Si el navegador no deja guardar, no pasa nada.
const KEY_SAVED = "jb_saved_jobs";
const KEY_SEEN = "jb_seen_jobs";

function read(k: string): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(k) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "number") : [];
  } catch {
    return [];
  }
}
function write(k: string, v: number[]) {
  try {
    localStorage.setItem(k, JSON.stringify(v.slice(-500)));
  } catch {
    /* sin almacenamiento */
  }
}

export const savedIds = () => new Set(read(KEY_SAVED));
export const seenIds = () => new Set(read(KEY_SEEN));
export function toggleSaved(id: number): boolean {
  const s = read(KEY_SAVED);
  const on = !s.includes(id);
  write(KEY_SAVED, on ? [...s, id] : s.filter((x) => x !== id));
  window.dispatchEvent(new Event("jb-saved"));
  return on;
}
export function markSeen(id: number) {
  const s = read(KEY_SEEN);
  if (!s.includes(id)) write(KEY_SEEN, [...s, id]);
}
