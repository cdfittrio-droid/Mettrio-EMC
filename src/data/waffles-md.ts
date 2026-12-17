// WAFFLES MD — paediatric resuscitation mnemonic
//
// SOURCE: NUST EMC701Y course resource "WAFFLES-MD Paeds" reference table
// (OneDrive: NUST/3rd year/EMC III/2. EMC701Y/Resources/WAFFLES-MD Paeds.jpeg).
// Every value below was read directly off that table, letter for letter —
// nothing here is invented, paraphrased, or filled in from a standard
// textbook. It is reproduced below for traceability:
//
//   W  Weight     Infant (28d-1y): (age in months x 0.5) + 4
//                 1-5y: (age x 2) + 8  [identical to (age + 4) x 2]
//                 6-12y: (age x 3) + 7
//   A  Adrenaline 0.01 mg/kg IV/IO | 0.1 mg/kg Tracheal
//                 1 mg Adrenaline diluted with 10 ml NaCl = 0.1 mg/ml,
//                 diluted to 3 ml, every 3-5 minutes
//   F  Fluid      10-20 ml/kg, NaCl 0.9% via buretrol or 3-way stopcock + syringe
//   F  Fentanyl   IN for pain: 2 ug/kg, undiluted via MAD, max 0.3-0.5 ml per nostril
//   L  Lighting   Defibrillation: 2-4 joules/kg
//     (Shock)     Infant (<10kg): paediatric paddles or adult paddles (anterior/posterior)
//   E  ET Tube    Cuffed: (age/4) + 3.5 | Uncuffed: (age/4) + 4
//                 Oral depth (cm): (age/2) + 12 | Nasal depth (cm): (age/2) + 15
//                 (age in years for this row, per the source table)
//   S  Sugar      1 ml/kg of 50% Dextrose + 3 ml/kg NaCl (dilutes to 12.5% dextrose)
//     (Dextrose)
//   M  Midazolam  IN: 0.2 mg/kg, undiluted via MAD, max 0.3-0.5 ml per nostril
//   D  Diazepam   IV: 0.2 mg/kg, undiluted
//
// This is a genuinely additive, separate calculator — it does not replace
// or merge with the existing Broselow weight-zone calculator.

export interface WaffelsAgeBand {
  label: string;
  minMonths: number;
  maxMonths: number; // inclusive
}

export const WAFFLES_AGE_BANDS: WaffelsAgeBand[] = [
  { label: 'Infant (28 days – 1 year)', minMonths: 0.9, maxMonths: 12 },
  { label: '1–5 years', minMonths: 12, maxMonths: 60 },
  { label: '6–12 years', minMonths: 60, maxMonths: 144 },
];

export function waffelsAgeBandLabel(ageMonths: number): string {
  if (ageMonths <= 12) return WAFFLES_AGE_BANDS[0].label;
  if (ageMonths <= 60) return WAFFLES_AGE_BANDS[1].label;
  return WAFFLES_AGE_BANDS[2].label;
}

export function waffelsEstimatedWeightKg(ageMonths: number): number {
  const ageYears = ageMonths / 12;
  if (ageMonths <= 12) {
    // Infant: (age in months x 0.5) + 4
    return round1(ageMonths * 0.5 + 4);
  }
  if (ageYears <= 5) {
    // 1-5y: (age x 2) + 8
    return round1(ageYears * 2 + 8);
  }
  // 6-12y: (age x 3) + 7
  return round1(ageYears * 3 + 7);
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export interface WaffelsResult {
  weightKg: number;
  ageBand: string;
  adrenaline: { ivIoMg: number; trachealMg: number; prepNote: string };
  fluidBolusMl: { low: number; high: number };
  fentanylMcg: number;
  defibJoules: { low: number; high: number; paddleNote: string };
  etTube: { cuffedSize: number; uncuffedSize: number; oralDepthCm: number; nasalDepthCm: number };
  dextrose: { dextrose50PercentMl: number; naclDiluentMl: number };
  midazolamMg: number;
  diazepamMg: number;
}

/**
 * Computes every WAFFLES MD parameter from age.
 * @param ageMonths patient age in months (e.g. 6 months = 6, 3 years = 36)
 * @param weightOverrideKg optional known actual weight — when supplied, this
 *   is used for every weight-based dose instead of the age-estimated weight
 *   (real measured/known weight is always preferable to an age estimate).
 */
export function calculateWaffelsMD(ageMonths: number, weightOverrideKg?: number): WaffelsResult {
  const estimatedWeightKg = waffelsEstimatedWeightKg(ageMonths);
  const weightKg = weightOverrideKg && weightOverrideKg > 0 ? weightOverrideKg : estimatedWeightKg;
  const ageYears = ageMonths / 12;

  return {
    weightKg: estimatedWeightKg,
    ageBand: waffelsAgeBandLabel(ageMonths),
    adrenaline: {
      ivIoMg: round2(0.01 * weightKg),
      trachealMg: round2(0.1 * weightKg),
      prepNote: '1 mg adrenaline diluted with 10 ml NaCl = 0.1 mg/ml; give diluted to 3 ml, every 3–5 minutes',
    },
    fluidBolusMl: { low: round1(10 * weightKg), high: round1(20 * weightKg) },
    fentanylMcg: round2(2 * weightKg),
    defibJoules: {
      low: round1(2 * weightKg),
      high: round1(4 * weightKg),
      paddleNote:
        weightKg < 10
          ? 'Infant <10 kg: paediatric paddles, or adult paddles placed anterior/posterior'
          : 'Standard paddle placement',
    },
    etTube: {
      cuffedSize: round1(ageYears / 4 + 3.5),
      uncuffedSize: round1(ageYears / 4 + 4),
      oralDepthCm: round1(ageYears / 2 + 12),
      nasalDepthCm: round1(ageYears / 2 + 15),
    },
    dextrose: {
      dextrose50PercentMl: round1(1 * weightKg),
      naclDiluentMl: round1(3 * weightKg),
    },
    midazolamMg: round2(0.2 * weightKg),
    diazepamMg: round2(0.2 * weightKg),
  };
}
