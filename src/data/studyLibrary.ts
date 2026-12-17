import raw from './studyLibrary.json';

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

export const STUDY_LIBRARY = raw as unknown as LibraryDocument[];

export const YEARS: YearLevel[] = ['1st', '2nd', '3rd'];

export function yearLabel(year: YearLevel): string {
  return year === '1st' ? '1st year' : year === '2nd' ? '2nd year' : '3rd year';
}

export function docsForYear(year: YearLevel | 'all'): LibraryDocument[] {
  if (year === 'all') return STUDY_LIBRARY;
  return STUDY_LIBRARY.filter((d) => d.year === year);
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

export function getDocument(id: string): LibraryDocument | undefined {
  return STUDY_LIBRARY.find((d) => d.id === id);
}

export function countsByYear(): Record<YearLevel, number> {
  const counts: Record<YearLevel, number> = { '1st': 0, '2nd': 0, '3rd': 0 };
  for (const d of STUDY_LIBRARY) counts[d.year]++;
  return counts;
}
