// Jobersity — metadatos por página (título, descripción, canonical, hreflang, Open Graph y JSON-LD).
// El HTML prerenderizado ya trae estos datos; esto los mantiene correctos al navegar dentro de la web.
import type { Lang } from "@/lib/i18n";

export const SITE = "https://jobersity.com";

export type Alt = Partial<Record<Lang | "x-default", string>>;

function upsert(selector: string, make: () => HTMLElement): HTMLElement {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) {
    el = make();
    document.head.appendChild(el);
  }
  return el;
}
const metaName = (name: string, content: string) =>
  upsert(`meta[name="${name}"]`, () => Object.assign(document.createElement("meta"), { name })).setAttribute("content", content);
const metaProp = (prop: string, content: string) =>
  upsert(`meta[property="${prop}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("property", prop);
    return m;
  }).setAttribute("content", content);

export function setMeta(
  title: string,
  desc: string,
  path: string,
  lang: Lang,
  ld?: object | object[],
  opts: { alt?: Alt; noindex?: boolean; image?: string } = {},
) {
  document.title = title;
  document.documentElement.lang = lang;
  const d = desc.replace(/\s+/g, " ").trim().slice(0, 300);
  const url = `${SITE}${path}`;
  metaName("description", d);
  upsert('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" })).setAttribute("href", url);
  metaName("robots", opts.noindex ? "noindex, follow" : "index, follow, max-image-preview:large");

  // hreflang: se borran los anteriores y se ponen los de esta página
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((n) => n.remove());
  const alt: Alt = opts.alt || { [lang]: path };
  Object.entries(alt).forEach(([hl, p]) => {
    if (!p) return;
    const l = document.createElement("link");
    l.rel = "alternate";
    l.hreflang = hl;
    l.href = `${SITE}${p}`;
    document.head.appendChild(l);
  });

  const img = opts.image || `${SITE}/${lang === "es" ? "og-es.png" : "og-en.png"}`;
  metaProp("og:title", title);
  metaProp("og:description", d);
  metaProp("og:url", url);
  metaProp("og:locale", lang === "es" ? "es_ES" : "en_GB");
  metaProp("og:locale:alternate", lang === "es" ? "en_GB" : "es_ES");
  metaProp("og:image", img);
  metaName("twitter:title", title);
  metaName("twitter:description", d);
  metaName("twitter:image", img);

  document.getElementById("jb-ld")?.remove();
  if (ld) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "jb-ld";
    s.text = JSON.stringify(ld);
    document.head.appendChild(s);
  }
}

export function noindex() {
  metaName("robots", "noindex, nofollow");
}
