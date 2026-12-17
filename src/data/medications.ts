import raw from './medications.json';

export interface Medication {
  id: string;
  name: string;
  scope: string; // 'ALS' | 'ECT'
  contentStatus?: string;
  classification: string;
  schedule: string;
  maxQuantityOnHand?: string;
  pharmacokinetics?: string;
  pharmacologicalAction: string;
  indications: string[];
  contraindications: string[];
  precautions?: string[];
  adverseEffects?: string[];
  dosage?: string;
  packaging?: string;
  [key: string]: unknown;
}

export const MEDICATIONS = raw as unknown as Medication[];

export function findMedication(id: string): Medication | undefined {
  return MEDICATIONS.find((m) => m.id === id);
}
