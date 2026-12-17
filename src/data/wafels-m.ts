// WAFELS-M — paediatric resuscitation mnemonic, ECT scope
//
// SOURCE: NUST EMC601Y course resource "Emergency Medical Care II" 2nd-year
// lecture notes, slide titled "CALCULATING CHILDREN'S WEIGHT / WAFELS - M"
// (OneDrive: NUST/2nd year/Emergency Medical Care II/2026 lecture notes/
// PPT- Paediatrics/PPT- Paediatrics_1.pdf).
//
// This is a DIFFERENT, separate mnemonic from the ALS-scope "WAFFLES MD"
// found in the EMC701Y (3rd-year) resource — do not confuse or merge them.
// WAFELS-M has 7 letters (no Amiodarone, no Fentanyl, no Midazolam, no
// Diazepam), ending in Morphine rather than Midazolam/Diazepam. CD recalled
// this version verbally as including Amiodarone — the real source document
// does not mention Amiodarone anywhere; only Morphine appears as the final
// "M". That discrepancy is reported to CD rather than silently resolved —
// this file follows the real document, not her recollection.
//
// Every value below was read directly off that slide, letter for letter:
//
//   W  Weight                  "Originally: Kg = (age + 4) x 2"
//                               (the slide notes other weight-estimation
//                               options exist but does not spell them out —
//                               only this formula is given explicitly)
//   A  Adrenaline               0.01 mg/kg (1:10 000)
//   F  Fluids                   10 - 20 ml/kg
//   E  Extra-glottic device     "Size per weight" — the slide gives no
//                               numeric sizing table; this is deliberately
//                               left as a prompt to check the device's own
//                               weight-based sizing chart, not invented
//   L  Lightening (defib)       2 - 4 joules/kg
//   S  Sugar                    1 ml/kg of 12.5% solution
//   M  Morphine                 0.1 mg/kg
//
// This is additive — a second, separate calculator alongside the existing
// ALS "WAFFLES MD" one. Neither replaces the other.

export interface WafelsMResult {
  weightKg: number;
  adrenalineMg: number;
  fluidBolusMl: { low: number; high: number };
  defibJoules: { low: number; high: number };
  dextroseMl: number;
  morphineMg: number;
}

export function wafelsMEstimatedWeightKg(ageYears: number): number {
  // "Originally: Kg = (age + 4) x 2" — the only formula the source slide
  // states explicitly.
  return round1((ageYears + 4) * 2);
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/**
 * Computes every WAFELS-M parameter from age (ECT scope).
 * @param ageYears patient age in years (decimals allowed, e.g. 4.5)
 * @param weightOverrideKg optional known actual weight — when supplied, this
 *   is used for every weight-based dose instead of the age-estimated weight.
 */
export function calculateWafelsM(ageYears: number, weightOverrideKg?: number): WafelsMResult {
  const estimatedWeightKg = wafelsMEstimatedWeightKg(ageYears);
  const weightKg = weightOverrideKg && weightOverrideKg > 0 ? weightOverrideKg : estimatedWeightKg;

  return {
    weightKg: estimatedWeightKg,
    adrenalineMg: round2(0.01 * weightKg),
    fluidBolusMl: { low: round1(10 * weightKg), high: round1(20 * weightKg) },
    defibJoules: { low: round1(2 * weightKg), high: round1(4 * weightKg) },
    dextroseMl: round1(1 * weightKg),
    morphineMg: round2(0.1 * weightKg),
  };
}
