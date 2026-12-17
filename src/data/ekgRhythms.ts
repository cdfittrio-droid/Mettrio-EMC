import raw from './ekgRhythms.json';

export interface EkgRhythm {
  id: string;
  name: string;
  heartRate: string;
  pWave: string;
  prInterval: string;
  qrsComplex: string;
  keyFeatures: string;
  treatment: string;
  lifeThreatening: boolean;
}

export const EKG_RHYTHMS = raw as unknown as EkgRhythm[];
