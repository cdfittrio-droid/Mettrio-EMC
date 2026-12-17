import raw from './protocols.json';

export interface ProtocolSection {
  heading: string;
  lines: string[];
}

export interface Protocol {
  id: string;
  title: string;
  scope: string; // 'ALL' | 'ALS' | 'ECT' etc.
  summary: string;
  sections: ProtocolSection[];
  notes?: string[];
  source: string;
}

export const PROTOCOLS = raw as unknown as Protocol[];

export function findProtocol(id: string): Protocol | undefined {
  return PROTOCOLS.find((p) => p.id === id);
}
