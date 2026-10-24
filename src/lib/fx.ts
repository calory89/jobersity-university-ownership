// Tipos de cambio del Banco Central Europeo (los descarga el build en /fx.json). Para mostrar sueldos en euros.
type Fx = { date: string; rates: Record<string, number> };
let cache: Promise<Fx | null> | null = null;
export function loadFx(): Promise<Fx | null> {
  if (!cache) cache = fetch("/fx.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return cache;
}
// Importe en euros (null si no hay tipo para esa moneda)
export function toEur(fx: Fx | null, amount: number, cur: string): number | null {
  if (!fx || cur === "EUR") return cur === "EUR" ? amount : null;
  const r = fx.rates[cur];
  return r ? amount / r : null;
}
export const roundK = (n: number) => Math.round(n / 1000) * 1000;
