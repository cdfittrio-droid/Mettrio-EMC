import { withBasePath } from '@/lib/basePath';

// The Study Library dataset (260 documents, ~12MB of lecture text + image
// references) used to be statically imported here, which baked the whole
// thing into the app's single JS bundle that must download and execute
// before ANYTHING renders — the cause of the app loading very slowly (or
// appearing blank) on a slow/mobile connection. It's now served as a plain
// static JSON file (public/data/studyLibrary.json) and fetched on demand,
// only by the screens that actually need it, so the home screen and most
// other screens never have to load it at all.

export type YearLevel = '1st' | '2nd' | '3rd';

export interface LibraryBlock {
  page: number;
  text?: string;
  image?: string;
  imageUrl?: string;
  caption?: string;
}

export interface LibraryDocument {
  id: string;
  title: string;
  module: string;
  year: YearLevel;
  category: string;
  content: string;
  blocks?: LibraryBlock[];
}

export const YEARS: YearLevel[] = ['1st', '2nd', '3rd'];

export function yearLabel(year: YearLevel): string {
  return year === '1st' ? '1st year' : year === '2nd' ? '2nd year' : '3rd year';
}

// Precomputed once at build time so the home screen's "260 documents" badge
// never needs to fetch the full dataset just to show a count.
export const STUDY_LIBRARY_COUNTS: Record<YearLevel, number> = {
  '1st': 38,
  '2nd': 148,
  '3rd': 74,
};
export const STUDY_LIBRARY_TOTAL = 260;

let cache: LibraryDocument[] | null = null;
let inFlight: Promise<LibraryDocument[]> | null = null;

export function loadStudyLibrary(): Promise<LibraryDocument[]> {
  if (cache) return Promise.resolve(cache);
  if (!inFlight) {
    inFlight = fetch(withBasePath('/data/studyLibrary.json'))
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load Study Library (${r.status})`);
        return r.json();
      })
      .then((data: LibraryDocument[]) => {
        cache = data;
        return data;
      })
      .catch((err) => {
        inFlight = null; // allow retry on failure
        throw err;
      });
  }
  return inFlight;
}

export async function docsForYear(year: YearLevel | 'all'): Promise<LibraryDocument[]> {
  const all = await loadStudyLibrary();
  if (year === 'all') return all;
  return all.filter((d) => d.year === year);
}

export interface ModuleGroup {
  module: string;
  documents: LibraryDocument[];
}

export function groupByModule(docs: LibraryDocument[]): ModuleGroup[] {
  const map = new Map<string, LibraryDocument[]>();
  for (const doc of docs) {
    const list = map.get(doc.module) ?? [];
    list.push(doc);
    map.set(doc.module, list);
  }
  return Array.from(map.entries())
    .map(([module, documents]) => ({ module, documents }))
    .sort((a, b) => a.module.localeCompare(b.module));
}

export async function getDocument(id: string): Promise<LibraryDocument | undefined> {
  const all = await loadStudyLibrary();
  return all.find((d) => d.id === id);
}

export async function countsByYear(): Promise<Record<YearLevel, number>> {
  const all = await loadStudyLibrary();
  const counts: Record<YearLevel, number> = { '1st': 0, '2nd': 0, '3rd': 0 };
  for (const d of all) counts[d.year]++;
  return counts;
}
