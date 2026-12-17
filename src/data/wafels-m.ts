// WAFELS-M — paediatric resuscitation mnemonic, ECT scope
//
// SOURCE: NUST EMC601Y course resource "Emergency Medical Care II" 2nd-year
// lecture notes, slide titled "CALCULATING CHILDREN'S WEIGHT / WAFELS - M"
// (OneDrive: NUST/2nd year/Emergency Medical Care II/2026 lecture notes/
// PPT- Paediatrics/PPT- Paediatrics_1.pdf).
//
// This is a DIFFERENT, separate mnemonic from the ALS-scope "WAFFLES MD"
// found in the EMC701Y (3rd-year) resource — do not confuse or merge them.
// WAFELS-M has 7 core letters, ending in Morphine as the final "M" — the
// source slide itself does not print Amiodarone under any letter.
//
// UPDATE (2026-12-17): CD has confirmed, as the practitioner/student, that
// Amiodarone is correctly included here because it is one of the drugs
// given during CPR/cardiac arrest, which is within WAFELS-M's scope. This
// is now shown as an additional CPR-drug line alongside the 7 lettered
// items, not slotted into a specific letter (the source slide's own letter
// mapping is left unchanged). Its dose is NOT invented here — it is taken
// directly from this app's own verified ECT Drug Formulary entry
// (`ect-amiodarone`, scope ECT, source: "Emergency Care Technician (ECT)
// Protocols – Namibia, NECPA/HPCNA, Final draft, Oct 2018"), for
// consistency with the rest of the app rather than a newly derived figure.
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
  /** Amiodarone (CPR/cardiac arrest) — per CD's confirmed scope, dose from
   * the app's verified ECT Drug Formulary entry (5 mg/kg initial, max
   * 300 mg single dose; may repeat x2 to a max of 15 mg/kg total, max
   * second dose 150 mg). Not part of the source slide's own 7-letter
   * mapping — reported as an additional CPR-drug line. */
  amiodaroneInitialMg: number;
  amiodaroneMaxSecondMg: number;
  amiodaroneMaxTotalMg: number;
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
    // Per the app's verified ECT Drug Formulary Amiodarone entry:
    // "5mg/kg IVI slowly, may repeat x2 to max 15mg/kg (max single 300mg,
    // max second 150mg)."
    amiodaroneInitialMg: Math.min(round2(5 * weightKg), 300),
    amiodaroneMaxSecondMg: Math.min(round2(5 * weightKg), 150),
    amiodaroneMaxTotalMg: round2(15 * weightKg),
  };
}
