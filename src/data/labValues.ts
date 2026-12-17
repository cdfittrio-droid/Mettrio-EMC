import raw from './labValues.json';

export interface LabRow {
  test: string;
  range: string;
}

export interface LabPanel {
  id: string;
  title: string;
  rows: LabRow[];
}

export const LAB_PANELS = raw as unknown as LabPanel[];
