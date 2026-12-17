import raw from './osceStations.json';

export interface OsceStep {
  id?: string;
  text: string;
  maxMarks: number;
  critical?: boolean;
}

export interface OsceStation {
  id: string;
  title: string;
  scope: string;
  yearLevel: 1 | 2 | 3;
  protocolId?: string;
  officialSource?: boolean;
  reference: string;
  timeAllowedMin: number;
  candidateInstruction: string;
  variants?: string[];
  equipment: string[];
  passMarkPct: number;
  steps: OsceStep[];
}

export const OSCE_STATIONS = raw as unknown as OsceStation[];

export function stationsForYear(year: 1 | 2 | 3 | 'all'): OsceStation[] {
  if (year === 'all') return OSCE_STATIONS;
  return OSCE_STATIONS.filter((s) => s.yearLevel === year);
}
