import raw from './memoryAids.json';

export interface MemoryAid {
  mnemonic: string;
  meaning: string;
}

export interface DrugDoseSummary {
  drug: string;
  adult: string;
  paediatric: string;
}

export interface PaedWeightDose {
  weight: string;
  [key: string]: string;
}

const data = raw as unknown as {
  memoryAids: MemoryAid[];
  drugDoseSummary: DrugDoseSummary[];
  paedWeightDoses: PaedWeightDose[];
  quickRefNotes: string[];
};

export const MEMORY_AIDS = data.memoryAids;
export const DRUG_DOSE_SUMMARY = data.drugDoseSummary;
export const PAED_WEIGHT_DOSES = data.paedWeightDoses;
export const QUICKREF_NOTES = data.quickRefNotes;
