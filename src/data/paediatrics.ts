// =============================================================================
// Paediatric Quick Reference — vitals, calculations and weight-based dosing.
// Source: NUST EMC701Y (3rd-year coursework) "Paediatric Medication and
// Calculations" handout, cross-referenced against the drug doses already in
// medications.ts where the same drug appears in both. Where the two sources
// agree, the official HPCNA/NECPA protocol dose (in medications.ts) is the
// one to use in practice — this handout's figures are shown as the
// classroom-taught quick-reference version, which can differ slightly in
// rounding/wording. Vitals tables, growth calculations, GCS, FLACC and the
// WAFFLES MD mnemonic are not in the HPCNA protocols at all and are unique
// to this source.
// =============================================================================

export const PAEDIATRIC_SOURCE = 'NUST EMC701Y coursework handout: "Paediatric Medication and Calculations" (3rd-year Emergency Medical Care programme)';

export interface VitalsRow {
  ageGroup: string;
  values: string[];
}

export const RESPIRATORY_RATE: { headers: string[]; rows: VitalsRow[] } = {
  headers: ['Age', 'Normal Respiratory Rate (/min)'],
  rows: [
    { ageGroup: 'Infant (<1 yr)', values: ['30–53'] },
    { ageGroup: 'Toddler (1–2 yrs)', values: ['22–37'] },
    { ageGroup: 'Preschool (3–5 yrs)', values: ['20–28'] },
    { ageGroup: 'School-age (6–11 yrs)', values: ['18–25'] },
    { ageGroup: 'Adolescent (12–15 yrs)', values: ['12–20'] },
  ],
};

export const HEART_RATE: { headers: string[]; rows: VitalsRow[] } = {
  headers: ['Age', 'Awake Rate', 'Sleeping Rate'],
  rows: [
    { ageGroup: 'Neonate (<28 days)', values: ['100–205', '90–160'] },
    { ageGroup: 'Infant (1 mo–1 yr)', values: ['100–190', '90–160'] },
    { ageGroup: 'Toddler (1–2 yrs)', values: ['98–140', '80–120'] },
    { ageGroup: 'Preschool (3–5 yrs)', values: ['80–120', '65–100'] },
    { ageGroup: 'School-age (6–11 yrs)', values: ['75–118', '58–90'] },
    { ageGroup: 'Adolescent (12–15 yrs)', values: ['60–100', '50–90'] },
  ],
};

export const BLOOD_PRESSURE: { headers: string[]; rows: VitalsRow[] } = {
  headers: ['Age', 'Systolic', 'Diastolic', 'Systolic Hypotension Threshold'],
  rows: [
    { ageGroup: 'Birth (12h, <1000g)', values: ['39–59', '16–36', '<40–50'] },
    { ageGroup: 'Birth (12h, 3kg)', values: ['60–76', '31–45', '<50'] },
    { ageGroup: 'Neonate (96h)', values: ['67–84', '35–53', '<60'] },
    { ageGroup: 'Infant (1–12 mo)', values: ['72–104', '37–56', '<70'] },
    { ageGroup: 'Toddler (1–2 yrs)', values: ['86–106', '42–63', '<70 + (age×2)'] },
    { ageGroup: 'Preschool (3–5 yrs)', values: ['89–112', '46–72', '<70 + (age×2)'] },
    { ageGroup: 'School-age (6–9 yrs)', values: ['97–115', '57–76', '<70 + (age×2)'] },
    { ageGroup: 'Preadolescent (10–11 yrs)', values: ['102–120', '61–80', '<90'] },
    { ageGroup: 'Adolescent (12–15 yrs)', values: ['110–131', '64–83', '<90'] },
  ],
};

export const TEMPERATURE: { headers: string[]; rows: VitalsRow[] } = {
  headers: ['Method', 'Normal Range (°C)'],
  rows: [
    { ageGroup: 'Rectal', values: ['36.6–38'] },
    { ageGroup: 'Ear', values: ['35.8–38'] },
    { ageGroup: 'Oral', values: ['35.5–37.5'] },
    { ageGroup: 'Axillary', values: ['36.5–37.5'] },
  ],
};

export interface CalcFormula {
  id: string;
  title: string;
  formulas: string[];
  notes?: string[];
}

export const CALCULATIONS: CalcFormula[] = [
  {
    id: 'weight-estimation', title: 'Weight Estimation',
    formulas: [
      'Infant (28 days – 1 year): (age in months × 0.5) + 4',
      '1–5 years: (age × 2) + 8, OR (age + 4) × 2',
      '6–12 years: (age × 3) + 7',
    ],
  },
  {
    id: 'bp-percentile', title: 'Blood Pressure Percentile',
    formulas: [
      'Neonates: 60 mmHg (reference systolic)',
      '5th percentile systolic: 70 + (age in years × 2)',
      '50th percentile systolic: 90 + (age in years × 2)',
    ],
  },
  {
    id: 'cardioversion', title: 'Paediatric Cardioversion / Defibrillation',
    formulas: [
      'Defibrillation: 2–4 J/kg',
      'Synchronised cardioversion — 1st shock: 0.5–1 J/kg',
      'Synchronised cardioversion — 2nd shock: 2 J/kg',
    ],
  },
  {
    id: 'ett-size', title: 'Endotracheal Tube Size',
    formulas: [
      'Preterm: 2.5–3.0 ETT, or gestational age (weeks) ÷ 10',
      'Term neonate: 3.0–3.5 ETT',
      '1–2 years: 4.0–4.5 ETT',
      '2–10 years — cuffed: (age ÷ 4) + 3.5',
      '2–10 years — uncuffed: (age ÷ 4) + 4',
    ],
  },
  {
    id: 'ett-depth', title: 'Endotracheal Tube Depth',
    formulas: [
      '<2 years: ETT size (mm) × 3',
      '≥2 years — Oral depth (cm): (age ÷ 2) + 12',
      '≥2 years — Nasal depth (cm): (age ÷ 2) + 15',
    ],
  },
  {
    id: 'fluid-bolus', title: 'Fluid Bolus',
    formulas: [
      'Neonates: 10 ml/kg',
      'Infants and children: 10–20 ml/kg',
      'Fluid of choice: 0.9% Sodium Chloride',
    ],
  },
  {
    id: 'maintenance-fluid', title: 'Maintenance Fluid — the 4-2-1 Rule',
    formulas: [
      '4 ml/kg/hr for the first 10kg of body weight',
      '+ 2 ml/kg/hr for each kg from 11–20kg',
      '+ 1 ml/kg/hr for each kg above 20kg',
      '= total ml/hr maintenance rate',
    ],
  },
  {
    id: 'urine-output', title: 'Expected Urine Output',
    formulas: [
      '<2 years: 2 ml/kg/hr',
      '≥2 years: 1 ml/kg/hr',
    ],
  },
  {
    id: 'dextrose-dilution', title: 'Dextrose Dilution for Paediatric Hypoglycaemia',
    formulas: [
      '1 ml/kg of 50% Dextrose + 3 ml/kg of 0.9% NaCl = 4 ml/kg of a 12.5% solution',
    ],
    notes: ['Matches the dilution method in the official ALS/ECT Dextrose 50% monograph — diluting to 12.5% before giving to children.'],
  },
];

export interface PaedDrugDose {
  drug: string;
  dose: string;
}

// Weight-based paediatric drug doses as taught in this coursework handout.
// Cross-check against the full official monograph in medications.ts before
// relying on this list in the field — the official protocol entry is the
// authoritative source; this is a quick-reference teaching summary.
export const PAEDIATRIC_DRUG_DOSES: PaedDrugDose[] = [
  { drug: 'Adrenaline', dose: '0.01 mg/kg IV/IO' },
  { drug: 'Atropine', dose: '0.02 mg/kg' },
  { drug: 'Adenosine', dose: 'First: 0.01 mg/kg with 5ml flush. Second: 0.02 mg/kg with 5ml flush' },
  { drug: 'Amiodarone', dose: '5 mg/kg over 20–60 minutes' },
  { drug: 'Buscopan', dose: '5 mg IM or slow IV (max 1.5 mg/kg)' },
  { drug: 'Beta2 stimulant (IV route)', dose: '5 µg/kg over 10 minutes' },
  { drug: 'Calcium Chloride 10%', dose: '20 mg/kg IV slowly' },
  { drug: 'Hydrocortisone', dose: '5 mg/kg IV slowly' },
  { drug: 'Methylprednisolone', dose: '1 mg/kg IV slow' },
  { drug: 'Dextrose', dose: '1 ml/kg of 50% + 3 ml/kg NaCl = 4 ml/kg of 12.5% solution' },
  { drug: 'Diazepam (IV)', dose: '0.2 mg/kg — >5yrs max 10mg; <5yrs max 5mg' },
  { drug: 'Diazepam (rectal)', dose: '0.5 mg/kg — up to 3yrs max 5mg; >3yrs max 10mg' },
  { drug: 'Furosemide', dose: '0.5–1 mg/kg over 1-2 minutes' },
  { drug: 'Fentanyl (analgesia)', dose: '1 µg/kg IV, or 2 µg/kg intranasal' },
  { drug: 'Fentanyl (sedation/analgesia)', dose: 'Loading 0.5 µg/kg; infusion 0.5–2 µg/kg/hr' },
  { drug: 'Glucagon', dose: '<20kg (<6yrs): 0.5mg IM/IV/SC. >20kg: 1mg IM/IV/SC' },
  { drug: 'Lorazepam', dose: '0.05–0.1 mg/kg IV slowly (max 4mg)' },
  { drug: 'Magnesium Sulphate', dose: '25–50 mg/kg over 10–20 minutes' },
  { drug: 'Midazolam (seizures)', dose: '0.15 mg/kg IV/IM, or 0.2 mg/kg intranasal' },
  { drug: 'Midazolam (sedation)', dose: '0.1–0.2 mg/kg' },
  { drug: 'Morphine (pain)', dose: '0.1 mg/kg IV' },
  { drug: 'Morphine (sedation)', dose: 'Loading 50–100 µg/kg; infusion 10–30 µg/kg/hr' },
  { drug: 'Naloxone', dose: '0.1 mg/kg slowly IV/IM (max 2mg)' },
  { drug: 'Ondansetron', dose: '0.1 mg/kg IM or slow IV' },
  { drug: 'Paracetamol', dose: 'Paediatric: 15 mg/kg; infant >10kg: 7.5 mg/kg IV. Max paediatric dose 20 mg/kg' },
  { drug: 'Promethazine', dose: '0.5 mg/kg slow IV/IM — >12yrs 25mg; 6-12yrs 12.5mg; 2-5yrs 6.25mg' },
  { drug: 'Sodium Bicarbonate 8.5%', dose: '1 ml/kg IV slow' },
  { drug: 'Tranexamic Acid (TXA)', dose: '15 mg/kg over 10 minutes; infusion 2 mg/kg/hr over 8 hours' },
  { drug: 'Ketamine', dose: '1–2 mg/kg (alternative induction agent)' },
  { drug: 'Etomidate', dose: '0.1–0.3 mg/kg (alternative induction agent)' },
  { drug: 'Suxamethonium', dose: '2–3 mg/kg' },
  { drug: 'Rocuronium', dose: '0.6 mg/kg' },
  { drug: 'Vecuronium', dose: '0.1 mg/kg' },
];

// -- Glasgow Coma Score (paediatric) -----------------------------------------
export interface GcsRow {
  category: 'Eye Opening' | 'Motor Response' | 'Verbal Response';
  score: number;
  over1yr: string;
  under1yr?: string;
  age2to5?: string;
  age0to23mo?: string;
}

export const PAEDIATRIC_GCS: GcsRow[] = [
  { category: 'Eye Opening', score: 4, over1yr: 'Spontaneously', under1yr: 'Spontaneously' },
  { category: 'Eye Opening', score: 3, over1yr: 'To verbal command', under1yr: 'To shout' },
  { category: 'Eye Opening', score: 2, over1yr: 'To pain', under1yr: 'To pain' },
  { category: 'Eye Opening', score: 1, over1yr: 'No response', under1yr: 'No response' },
  { category: 'Motor Response', score: 6, over1yr: 'Obeys', under1yr: 'Obeys' },
  { category: 'Motor Response', score: 5, over1yr: 'Localizes pain', under1yr: 'Localizes pain' },
  { category: 'Motor Response', score: 4, over1yr: 'Flexion-withdrawal', under1yr: 'Flexion-withdrawal' },
  { category: 'Motor Response', score: 3, over1yr: 'Flexion-abnormal (decorticate rigidity)', under1yr: 'Flexion-abnormal (decorticate rigidity)' },
  { category: 'Motor Response', score: 2, over1yr: 'Extension (decerebrate rigidity)', under1yr: 'Extension (decerebrate rigidity)' },
  { category: 'Motor Response', score: 1, over1yr: 'No response', under1yr: 'No response' },
  { category: 'Verbal Response', score: 5, over1yr: 'Orientated (>5yrs)', age2to5: 'Appropriate words/phrases', age0to23mo: 'Smiles/coos appropriately' },
  { category: 'Verbal Response', score: 4, over1yr: 'Disorientated/confused (>5yrs)', age2to5: 'Inappropriate words', age0to23mo: 'Cries and is consolable' },
  { category: 'Verbal Response', score: 3, over1yr: 'Inappropriate words (>5yrs)', age2to5: 'Persistent cries and screams', age0to23mo: 'Persistent inappropriate crying/screaming' },
  { category: 'Verbal Response', score: 2, over1yr: 'Incomprehensible sounds (>5yrs)', age2to5: 'Grunts', age0to23mo: 'Grunts, agitated and restless' },
  { category: 'Verbal Response', score: 1, over1yr: 'No response', age2to5: 'No response', age0to23mo: 'No response' },
];

// -- FLACC Pain Scale ---------------------------------------------------------
export interface FlaccRow {
  category: 'Face' | 'Legs' | 'Activity' | 'Cry' | 'Consolability';
  score0: string;
  score1: string;
  score2: string;
}

export const FLACC_SCALE: FlaccRow[] = [
  { category: 'Face', score0: 'No particular expression or smile', score1: 'Occasional grimace or frown, withdrawn, disinterested', score2: 'Frequent to constant frown, clenched jaw, quivering chin' },
  { category: 'Legs', score0: 'Normal position or relaxed', score1: 'Uneasy, restless, tense', score2: 'Kicking or legs drawn up' },
  { category: 'Activity', score0: 'Lying quietly, normal position, moves easily', score1: 'Squirming, shifting back and front, tense', score2: 'Arched, rigid or jerking' },
  { category: 'Cry', score0: 'No crying (awake or asleep)', score1: 'Moans or whimpers; constant complaint', score2: 'Crying steadily, screams or sobs, frequently complaint' },
  { category: 'Consolability', score0: 'Content, relaxed', score1: 'Reassured by occasional touching, hugging or being talked to, distractible', score2: 'Difficult to console and comfort' },
];

// -- WAFFLES MD mnemonic ------------------------------------------------------
export interface WafflesRow {
  letter: string;
  topic: string;
  infant: string;
  older: string;
}

export const WAFFLES_MD: WafflesRow[] = [
  { letter: 'W', topic: 'Weight', infant: '(age in months × 0.5) + 4', older: '1-5yrs: (age×2)+8 or (age+4)×2. 6-12yrs: (age×3)+7' },
  { letter: 'A', topic: 'Adrenaline', infant: '0.01 mg/kg IV/IO; 0.1 mg/kg tracheal', older: 'Dilute 1mg in 10ml NaCl = 0.1mg/ml; give diluted to 3ml every 3-5 min' },
  { letter: 'F', topic: 'Fluid', infant: '10–20 ml/kg', older: 'NaCl 0.9% via buretrol or three-way stopcock and syringe' },
  { letter: 'F', topic: 'Fentanyl', infant: 'IN for pain: 2 µg/kg', older: 'Administer undiluted via MAD — max 0.3-0.5ml per nostril' },
  { letter: 'L', topic: 'Lighting (Shock)', infant: 'Defibrillation 2-4 J/kg', older: 'Infant <10kg: paediatric paddles or adult paddles (anterior/posterior)' },
  { letter: 'E', topic: 'ET Tube', infant: 'Cuffed (age/4)+3.5; Uncuffed (age/4)+4', older: 'Depth — Oral (cm): (age/2)+12. Nasal (cm): (age/2)+15' },
  { letter: 'S', topic: 'Sugar (Dextrose)', infant: '1ml/kg (50% Dextrose) + 3ml/kg NaCl', older: '= 1ml/kg Dextrose diluted to 12.5%' },
  { letter: 'M', topic: 'Midazolam', infant: 'IN: 0.2 mg/kg', older: 'Administer undiluted via MAD — max 0.3-0.5ml per nostril' },
  { letter: 'D', topic: 'Diazepam', infant: 'IV: 0.2 mg/kg', older: 'Undiluted' },
];

// =============================================================================
// ECT-SCOPE quick reference (2nd-year coursework) — a DIFFERENT scope level
// from the WAFFLES mnemonic and PAEDIATRIC_DRUG_DOSES above, which are both
// 3rd-year/ALS material. Source: "ECT Study Notes" (NUST EMC601Y, 2nd-year
// coursework), Part 5: Quick Reference — itself built from the NECPA/HPCNA
// ECT Protocol (Oct 2018). The WAFFLES mnemonic has NO morphine entry at all
// (it only covers Weight/Adrenaline/Fluid/Fentanyl/Lighting/ET-tube/Sugar/
// Midazolam/Diazepam) — morphine dosing only appears at ECT scope, below,
// and the adult/paediatric doses here do not match any figure in WAFFLES.
// This is the single clearest example found so far of real scope-to-scope
// dosing differences across years; always use the official HPCNA/NECPA
// protocol entry in Drug Reference for the qualification you actually hold.
// =============================================================================
export const ECT_QUICKREF_SOURCE = 'NUST EMC601Y "ECT Study Notes" (2nd-year coursework), Part 5: Quick Reference — built from the NECPA/HPCNA ECT Protocol (Oct 2018)';

export interface MnemonicRow {
  mnemonic: string;
  meaning: string;
}

export const ECT_MEMORY_AIDS: MnemonicRow[] = [
  { mnemonic: 'HHH', meaning: 'Hazards, Hello, Help' },
  { mnemonic: 'CABC', meaning: 'Catastrophic bleed (trauma) / Compressions (arrest), Airway, Breathing, Circulation' },
  { mnemonic: 'AVPU', meaning: 'Alert, Voice, Pain, Unresponsive' },
  { mnemonic: 'ABCDE', meaning: 'Airway, Breathing, Circulation, Disability, Exposure' },
  { mnemonic: 'BM / LLF', meaning: 'Basic Manoeuvres (airway) / Look, Listen, Feel (breathing)' },
  { mnemonic: 'SAMPLE', meaning: 'Signs and symptoms, Allergies, Medications, Past history, Last intake/output, Events' },
  { mnemonic: 'CRENSSSOOT', meaning: 'Cardiac, Respiratory, Endocrine, Neurological, Social, Sexual, Surgical, Obstetric, Occupation, Travel' },
  { mnemonic: 'HABITSCHAMPS', meaning: 'Hypoxia, Arrhythmias, Brain, Infection, Temperature, Sugar, Convulsions, Hypertension, Alcohol, Metabolic, Poisons, Shock' },
  { mnemonic: 'AEIOU-TIPS', meaning: 'Alcohol, Epilepsy, Infection, Overdose, Uraemia; Trauma, Insulin, Poisoning, Stroke' },
  { mnemonic: 'OPQRST', meaning: 'Onset, Provokes, Quality, Region, Severity, Time' },
  { mnemonic: 'DCAP-BTLS', meaning: 'Deformities, Contusions/Crepitus, Abrasions, Punctures/Penetrations, Burns/Bruising, Tenderness, Lacerations, Swelling' },
  { mnemonic: 'RIPAP', meaning: 'Rate, Inspect, Palpate, Auscultate, Percuss' },
  { mnemonic: 'PMS', meaning: 'Pulse, Motor, Sensation (every limb)' },
  { mnemonic: 'FAST', meaning: 'Face, Arms, Speech, Time' },
  { mnemonic: 'Hs and Ts', meaning: 'Hypoxia, Hypovolaemia, Hypothermia, Hydrogen ion, Hypo/Hyperkalaemia, Hypoglycaemia; Tension, Tamponade, Toxins, Trauma, Thrombosis x 2' },
  { mnemonic: 'SLUDGE', meaning: 'Salivation, Lacrimation, Urination, Defecation, GI upset, Emesis (organophosphates)' },
  { mnemonic: 'MOVING', meaning: 'Newborn chest not moving: Mask, Obstruction, Ventilate firmer, Intubate, Nasal atresia, Gastric distension' },
  { mnemonic: 'AT-MIST', meaning: 'Age, Time, Mechanism, Injuries, Signs, Treatment (handover)' },
];

export interface EctDoseSummaryRow {
  drug: string;
  adult: string;
  paediatric: string;
}

export const ECT_DRUG_DOSE_SUMMARY: EctDoseSummaryRow[] = [
  { drug: 'Aspirin', adult: '300 mg chewed', paediatric: 'Contra-indicated under 12 y' },
  { drug: 'Activated charcoal', adult: '0.5 to 1 g/kg oral (within 1 h, GCS 15)', paediatric: '0.5 to 1 g/kg' },
  { drug: 'Adrenaline: arrest', adult: '1 mg IV/IO every 3 to 5 min', paediatric: '0.01 mg/kg IV/IO' },
  { drug: 'Adrenaline: anaphylaxis', adult: '0.5 mg IM (1:1000), every 15 to 20 min', paediatric: '0.01 mg/kg IM, every 5 to 15 min' },
  { drug: 'Adrenaline: asthma', adult: '0.3 mg IM/SC every 20 min', paediatric: '0.01 mg/kg IM (max 0.3 mg), max 3 doses' },
  { drug: 'Adrenaline: croup / laryngeal oedema', adult: '2 to 4 mg neb + NaCl to 5 ml', paediatric: 'Same' },
  { drug: 'Adrenaline infusion', adult: '2 to 10 µg/min', paediatric: '0.1 to 1 µg/kg/min (post-arrest)' },
  { drug: 'Amiodarone', adult: '300 mg, then 150 mg IV', paediatric: '5 mg/kg, max 15 mg/kg' },
  { drug: 'Atropine (organophosphates)', adult: '0.5 to 2.5 mg IV every 4 min', paediatric: '0.02 mg/kg (min 0.1 mg)' },
  { drug: 'Salbutamol neb', adult: '5 mg + 2.5 ml N/S', paediatric: 'Half adult dose' },
  { drug: 'Fenoterol neb', adult: '1.25 mg/2 ml + 3 ml N/S', paediatric: 'Half adult dose' },
  { drug: 'Clopidogrel', adult: '300 mg swallowed', paediatric: 'Not under 18 y' },
  { drug: 'Methylprednisolone', adult: '125 mg slow IV', paediatric: '1 mg/kg (max 30 mg)' },
  { drug: 'Hydrocortisone', adult: '200 to 500 mg slow IV', paediatric: '5 mg/kg' },
  { drug: 'Prednisolone', adult: '0.5 to 1 mg/kg oral', paediatric: '0.5 to 1 mg/kg oral' },
  { drug: 'Dextrose 50%', adult: '10 g (20 ml), max 30 g', paediatric: '1 ml/kg diluted to 12.5%' },
  { drug: 'Oral glucose', adult: '25 g buccal', paediatric: '(as per protocol)' },
  { drug: 'Diazepam', adult: '5 mg IV (max 20 mg) or 10 mg PR', paediatric: '0.2 mg/kg IV (max 5 / 10 mg) or 0.5 mg/kg PR' },
  { drug: 'Flumazenil', adult: '0.2 mg, then 0.1 mg/min, max 1 mg', paediatric: 'Not established' },
  { drug: 'Glucagon: hypo', adult: '1 mg IM', paediatric: 'Under 20 kg 0.5 mg, over 20 kg 1 mg' },
  { drug: 'GTN', adult: '0.4 mg spray / 1 tab SL every 5 min, max 3', paediatric: 'Contra-indicated' },
  { drug: 'Hyoscine butylbromide', adult: '10 to 20 mg IM / slow IV', paediatric: '5 mg (max 1.5 mg/kg/day)' },
  { drug: 'Ipratropium neb', adult: '0.5 mg (once)', paediatric: '1 to 5 y 0.25 mg; over 5 y 0.5 mg' },
  { drug: 'Lignocaine (local)', adult: '1 mg/kg (max 3 mg/kg; 6 mg/kg with adrenaline)', paediatric: 'Same' },
  { drug: 'Magnesium: asthma', adult: '1 to 2 g diluted to 10%, max 1.5 ml/min', paediatric: '25 to 50 mg/kg (max 2 g) over 10 to 20 min' },
  { drug: 'Magnesium: eclampsia', adult: '4 g (20%) over 20 min, then 1 to 2 g/h', paediatric: '—' },
  { drug: 'Metoclopramide', adult: 'Over 60 kg 10 mg; under 60 kg 5 mg', paediatric: 'Contra-indicated' },
  { drug: 'Morphine', adult: '3 to 5 mg slow IV (1 mg/30 s), max 20 mg', paediatric: '0.1 mg/kg, max total 0.2 mg/kg' },
  { drug: 'Morphine: pulmonary oedema', adult: '1 to 1.5 mg increments', paediatric: '—' },
  { drug: 'Naloxone', adult: '0.4 mg IV/IM every 5 min, max 2 mg', paediatric: '0.1 mg/kg, max 2 mg' },
  { drug: 'Entonox', adult: 'Self-administered', paediatric: 'Self-administered (must be able to cooperate)' },
  { drug: 'Paracetamol IV', adult: 'Over 50 kg 1 g; under 50 kg 15 mg/kg (max 4 g/24 h)', paediatric: 'Over 10 kg 15 mg/kg; under 10 kg 7.5 mg/kg' },
  { drug: 'Prochlorperazine', adult: '12.5 mg IM every 1 to 2 h', paediatric: 'Not recommended' },
  { drug: 'Promethazine', adult: '25 mg deep IM once', paediatric: 'Over 12 y 25 mg; 6 to 12 y 12.5 mg; 2 to 5 y 6.25 mg; not under 2 y' },
  { drug: 'Thiamine', adult: '100 mg slow IV', paediatric: '25 to 50 mg slow IV' },
];

export interface EctWeightDoseRow {
  weight: string;
  adrenalineAnaphylaxis: string;
  diazepamIv: string;
  dextrose: string;
  fluidBolus: string;
  paracetamolIv: string;
  naloxone: string;
  methylpredOrHydrocort: string;
  promethazine: string;
}

export const ECT_PAED_WEIGHT_DOSES: EctWeightDoseRow[] = [
  { weight: '5 kg (3 months)', adrenalineAnaphylaxis: '0.05 ml (0.05 mg)', diazepamIv: '1 mg', dextrose: '5 ml + 15 ml = 20 ml', fluidBolus: '50 to 100 ml', paracetamolIv: '37.5 mg (3.75 ml)', naloxone: '0.5 mg', methylpredOrHydrocort: '5 mg / 25 mg', promethazine: 'Not under 2 years' },
  { weight: '10 kg (1 year)', adrenalineAnaphylaxis: '0.1 ml (0.1 mg)', diazepamIv: '2 mg', dextrose: '10 ml + 30 ml = 40 ml', fluidBolus: '100 to 200 ml', paracetamolIv: '75 mg (7.5 ml)', naloxone: '1 mg', methylpredOrHydrocort: '10 mg / 50 mg', promethazine: 'Not under 2 years' },
  { weight: '15 kg (3 years)', adrenalineAnaphylaxis: '0.15 ml (0.15 mg)', diazepamIv: '3 mg', dextrose: '15 ml + 45 ml = 60 ml', fluidBolus: '150 to 300 ml', paracetamolIv: '225 mg (22.5 ml)', naloxone: '1.5 mg', methylpredOrHydrocort: '15 mg / 75 mg', promethazine: '6.25 mg (2 to 5 y)' },
  { weight: '20 kg (6 years)', adrenalineAnaphylaxis: '0.2 ml (0.2 mg)', diazepamIv: '4 mg', dextrose: '20 ml + 60 ml = 80 ml', fluidBolus: '200 to 400 ml', paracetamolIv: '300 mg (30 ml)', naloxone: '2 mg', methylpredOrHydrocort: '20 mg / 100 mg', promethazine: '12.5 mg (6 to 12 y)' },
  { weight: '30 kg (11 years)', adrenalineAnaphylaxis: '0.3 ml (0.3 mg)', diazepamIv: '6 mg', dextrose: '30 ml + 90 ml = 120 ml', fluidBolus: '300 to 600 ml', paracetamolIv: '450 mg (45 ml)', naloxone: '2 mg (max)', methylpredOrHydrocort: '30 mg / 150 mg', promethazine: '12.5 mg (6 to 12 y)' },
];

export const ECT_QUICKREF_NOTES: string[] = [
  'This replaces the class handout table (Appendix D), which had several values that differ from the protocol (D10/D25, naloxone 0.02 mg/kg, midazolam).',
  'Weight: (age × 2) + 8, or a Broselow tape.',
  'Diazepam maximum: 5 mg under 5 years, 10 mg over 5 years. Rectal 0.5 mg/kg: 5 mg under 3 years, 10 mg over 3 years.',
  'Glucagon: 0.5 mg under 20 kg, 1 mg over 20 kg. Salbutamol neb: half the adult dose (2.5 mg). Ipratropium: 0.25 mg (1 to 5 y), 0.5 mg (over 5 y).',
  'Where the class or lecturer teaches a different value, follow the current approved HPCNA/NECPA protocol.',
];
