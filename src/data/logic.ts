import { CITIES, CITY_IDS, PLACE_IDS, PLANT_TYPES } from './catalog';
import type { CityId, Filters, MapPoint, PlaceId, PlantType, Seedling, Water } from './types';

const oneOf = <T extends string>(list: T[], v: string | null): T | '' =>
  list.includes(v as T) ? (v as T) : '';

export function readFilters(p: URLSearchParams): Filters {
  const water = Number(p.get('water'));
  return {
    q: p.get('q') ?? '',
    city: oneOf<CityId>(CITY_IDS, p.get('city')),
    place: oneOf<PlaceId>(PLACE_IDS, p.get('place')),
    water: water === 1 || water === 2 || water === 3 ? water : '',
  };
}

export function toQuery(values: Record<string, string | number>): string {
  const p = new URLSearchParams();
  Object.entries(values).forEach(([k, v]) => v !== '' && p.set(k, String(v)));
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Ignore Arabic diacritics and hamza/taa-marbuta spelling differences when searching. */
const normalize = (s: string) =>
  s.toLowerCase().replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();

const names = (s: Seedling) => [normalize(s.name.ar), normalize(s.name.en)];

/** Where the query sits inside the original text, skipping over diacritics. */
export function matchRange(text: string, query: string): [number, number] | null {
  const q = normalize(query);
  if (!q) return null;
  let plain = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = /\s/.test(text[i]) ? ' ' : normalize(text[i]);
    if (!c) continue;
    plain += c[0];
    at.push(i);
  }
  const from = plain.indexOf(q);
  return from < 0 ? null : [at[from], at[from + q.length - 1] + 1];
}

/** Header search: either language, names that start with the query first, then by quantity. */
export function searchSeedlings(items: Seedling[], query: string, type: PlantType | ''): Seedling[] {
  const q = normalize(query);
  const rank = (s: Seedling) => (q && names(s).some((n) => n.startsWith(q)) ? 0 : 1);
  return items
    .filter((s) => (!type || s.type === type) && (!q || names(s).some((n) => n.includes(q))))
    .sort((a, b) => rank(a) - rank(b) || b.quantity - a.quantity);
}

export function filterSeedlings(items: Seedling[], f: Filters): Seedling[] {
  const q = normalize(f.q);
  return items.filter(
    (s) =>
      (!q || names(s).some((n) => n.includes(q))) &&
      (!f.city || s.city === f.city) &&
      (!f.place || s.places.includes(f.place)) &&
      (!f.water || s.water === f.water),
  );
}

export function recommend(items: Seedling[], city: CityId, place: PlaceId, water: Water): Seedling[] {
  const climate = CITIES[city].climate;
  const seen = new Set<string>();
  return items
    .filter((s) => s.places.includes(place) && s.water <= water && s.climateFit.includes(climate))
    .sort((a, b) => Number(b.city === city) - Number(a.city === city) || b.quantity - a.quantity)
    .filter((s) => {
      const key = normalize(s.name.ar);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
}

const wholeAtLeastOne = (v: string) => Number.isInteger(Number(v)) && Number(v) >= 1;

export interface RequestDraft { name: string; quantity: string; message: string }
export type RequestErrors = Partial<Record<keyof RequestDraft, true>>;

export function validateRequest(d: RequestDraft, available: number): RequestErrors {
  const e: RequestErrors = {};
  if (!d.name.trim()) e.name = true;
  if (!wholeAtLeastOne(d.quantity) || Number(d.quantity) > available) e.quantity = true;
  if (!d.message.trim()) e.message = true;
  return e;
}

export interface SeedlingDraft {
  name: string; type: PlantType | ''; quantity: string; city: CityId | ''; place: PlaceId | '';
  water: '' | '1' | '2' | '3'; notes: string; photos: string[]; location: MapPoint | null;
}
export type SeedlingField = 'name' | 'type' | 'quantity' | 'city' | 'place' | 'water' | 'photos' | 'location';
export type SeedlingErrors = Partial<Record<SeedlingField, true>>;

export function validateSeedling(d: SeedlingDraft): SeedlingErrors {
  const e: SeedlingErrors = {};
  if (d.name.trim().length < 2) e.name = true;
  if (!d.type || !PLANT_TYPES.includes(d.type)) e.type = true;
  if (!wholeAtLeastOne(d.quantity)) e.quantity = true;
  if (!d.city) e.city = true;
  if (!d.place) e.place = true;
  if (!d.water) e.water = true;
  if (!d.photos.length) e.photos = true;
  if (!d.location) e.location = true;
  return e;
}

/** Listings without an exact point sit near their city centre, spread so pins don't overlap. */
export function pinPositions(items: Seedling[]): Array<{ seedling: Seedling; at: MapPoint }> {
  const perCity: Partial<Record<CityId, number>> = {};
  return items.map((s) => {
    if (s.location) return { seedling: s, at: s.location };
    const n = (perCity[s.city] = (perCity[s.city] ?? 0) + 1) - 1;
    const c = CITIES[s.city];
    return { seedling: s, at: { x: c.x + n * 5, y: c.y + n * 3 } };
  });
}
