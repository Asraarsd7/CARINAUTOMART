import type { Product } from "./types";

/** The slice of a product that search needs; small enough to send to the browser. */
export type SearchEntry = {
  slug: string; name: string; title: string; variant: string | null; group: string | null; brand: string | null;
  category: string; type: string; price: number | null; image: string | null; kind: "cutout" | "scene"; extra: string;
};

export const toSearchEntry = (p: Product, categoryName: string): SearchEntry => ({
  slug: p.slug, name: p.name, title: p.title, variant: p.variant, group: p.group, brand: p.brand, category: categoryName, type: p.type, price: p.price,
  image: p.images[0]?.src ?? null, kind: p.images[0]?.kind ?? "cutout",
  extra: [...p.highlights, ...p.specs.map(([, v]) => v), ...p.fitments.map((f) => `${f.make} ${f.model} ${f.listedAs}`), p.sku ?? ""].join(" "),
});

const PHRASES: [RegExp, string][] = [
  [/\bdash\s?cam(era)?s?\b/g, "dashcam"], [/\bhead\s?(light|lamp)s?\b/g, "headlight"], [/\bfog\s?(light|lamp)s?\b/g, "fog"],
  [/\bcar\s?play\b/g, "carplay"], [/\bwi-?\s?fi\b/g, "wifi"], [/\bjump\s?start(er)?s?\b/g, "jumpstarter"], [/\btires?\b/g, "tyre"],
  [/\bair pump\b|\binflators?\b/g, "inflator"], [/\b(stereo|music system|head unit|android player|touch\s?screen)s?\b/g, "infotainment"],
  [/\bbulbs?\b/g, "bulb"], [/\bcovers?\b/g, "cover"], [/\bmaruti\b(?! suzuki)/g, "maruti suzuki"], [/\bvw\b/g, "volkswagen"], [/\bmercedes\b(?! benz)/g, "mercedes benz"],
];

export function normalise(input: string): string {
  let s = input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[-/]/g, " ").replace(/[^a-z0-9. ]+/g, " ");
  for (const [re, to] of PHRASES) s = s.replace(re, to);
  return s.replace(/\s+/g, " ").trim();
}

function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function scoreToken(token: string, words: string[], joined: string): number {
  let best = 0;
  for (const w of words) {
    if (w === token) return 3;
    if (w.startsWith(token)) best = Math.max(best, 2);
    else if (token.length >= 5 && withinOneEdit(token, w)) best = Math.max(best, 1);
  }
  // Model numbers are typed with and without gaps: "h120 sc", "dc4050".
  if (!best && token.length >= 3 && joined.includes(token)) best = 1.5;
  return best;
}

const cache = new WeakMap<SearchEntry, { name: string[]; nameJoined: string; rest: string[]; restJoined: string }>();
function prepare(e: SearchEntry) {
  let hit = cache.get(e);
  if (!hit) {
    const name = normalise(`${e.name} ${e.brand ?? ""}`), rest = normalise(`${e.category} ${e.type} ${e.extra}`);
    hit = { name: name.split(" "), nameJoined: name.replaceAll(" ", ""), rest: rest.split(" "), restJoined: rest.replaceAll(" ", "") };
    cache.set(e, hit);
  }
  return hit;
}

/** Every word must match somewhere; matches in the name count for more. */
export function search<T extends SearchEntry>(entries: T[], query: string): T[] {
  const tokens = normalise(query).split(" ").filter((t) => t && !["for", "the", "a", "car", "and", "with"].includes(t));
  if (!tokens.length) return normalise(query) ? entries : [];
  const hits: { e: T; score: number; i: number }[] = [];
  entries.forEach((e, i) => {
    const p = prepare(e);
    let score = 0;
    for (const t of tokens) {
      const n = scoreToken(t, p.name, p.nameJoined), r = scoreToken(t, p.rest, p.restJoined);
      if (!n && !r) return;
      score += Math.max(n * 3, r);
    }
    hits.push({ e, score, i });
  });
  return hits.sort((a, b) => b.score - a.score || a.i - b.i).map((h) => h.e);
}
