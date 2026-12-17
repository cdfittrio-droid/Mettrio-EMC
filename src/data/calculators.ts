import raw from './calculators.json';

export interface CalculatorMeta {
  id: string;
  title: string;
  category: string;
  description: string;
}

export const CALCULATORS = raw as unknown as CalculatorMeta[];

// Note: the old bundle's calculator metadata (titles/descriptions) was
// recovered intact, but the underlying formula code was not extractable as
// plain data. These are all standard, widely-published EMS/paediatric
// formulas (not NUST-specific proprietary content), so they are
// re-implemented here directly rather than guessed at.

export function fluidMaintenance421(weightKg: number) {
  let rate = 0;
  if (weightKg <= 10) rate = 4 * weightKg;
  else if (weightKg <= 20) rate = 40 + 2 * (weightKg - 10);
  else rate = 60 + 1 * (weightKg - 20);
  return {
    ratePerHour: Math.round(rate),
    breakdown: '4 mL/kg for first 10 kg + 2 mL/kg for next 10 kg + 1 mL/kg thereafter',
  };
}

export function ivDripRate(volumeMl: number, timeMin: number, dropFactor: number) {
  if (timeMin <= 0) return { dropsPerMin: 0 };
  return { dropsPerMin: Math.round((volumeMl * dropFactor) / timeMin) };
}

export function ivInfusionRate(volumeMl: number, timeHours: number) {
  if (timeHours <= 0) return { mlPerHour: 0 };
  return { mlPerHour: Math.round(volumeMl / timeHours) };
}

export function weightBasedDose(mgPerKg: number, weightKg: number) {
  return { totalMg: Math.round(mgPerKg * weightKg * 100) / 100 };
}

export function shockIndex(heartRate: number, systolicBp: number) {
  if (systolicBp <= 0) return { index: 0, flag: 'invalid' };
  const index = Math.round((heartRate / systolicBp) * 100) / 100;
  return { index, flag: index > 0.9 ? 'elevated — consider occult shock' : 'normal range' };
}

export const GCS_EYE = [
  { score: 4, label: 'Spontaneous' },
  { score: 3, label: 'To voice' },
  { score: 2, label: 'To pain' },
  { score: 1, label: 'None' },
];
export const GCS_VERBAL = [
  { score: 5, label: 'Oriented' },
  { score: 4, label: 'Confused' },
  { score: 3, label: 'Inappropriate words' },
  { score: 2, label: 'Incomprehensible sounds' },
  { score: 1, label: 'None' },
];
export const GCS_MOTOR = [
  { score: 6, label: 'Obeys commands' },
  { score: 5, label: 'Localizes pain' },
  { score: 4, label: 'Withdraws from pain' },
  { score: 3, label: 'Abnormal flexion' },
  { score: 2, label: 'Abnormal extension' },
  { score: 1, label: 'None' },
];

export const BROSELOW_ZONES = [
  { color: 'Grey', weightKg: '3-5' },
  { color: 'Pink', weightKg: '6-7' },
  { color: 'Red', weightKg: '8-9' },
  { color: 'Purple', weightKg: '10-11' },
  { color: 'Yellow', weightKg: '12-14' },
  { color: 'White', weightKg: '15-18' },
  { color: 'Blue', weightKg: '19-23' },
  { color: 'Orange', weightKg: '24-29' },
  { color: 'Green', weightKg: '30-36' },
];
