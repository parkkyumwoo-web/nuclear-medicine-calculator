import type { Nuclide, Examination, DoseLimit, PatientDoseCoefficient, DoseComparison } from "@/types/nuclide";

export const NUCLIDES: Record<string, Nuclide> = {
  "tc99m": {
    id: "tc99m",
    name: "Technetium-99m",
    symbol: "⁹⁹ᵐTc",
    halfLifeHours: 6.01,
    gammaConstant: 0.0195, // µSv·m²/MBq·h (140 keV gamma)
    primaryEnergy: 140,
  },
  "f18": {
    id: "f18",
    name: "Fluorine-18",
    symbol: "¹⁸F",
    halfLifeHours: 1.83,
    gammaConstant: 0.143, // µSv·m²/MBq·h (511 keV annihilation)
    primaryEnergy: 511,
  },
  "ga68": {
    id: "ga68",
    name: "Gallium-68",
    symbol: "⁶⁸Ga",
    halfLifeHours: 1.13, // 67.7 min
    gammaConstant: 0.134, // µSv·m²/MBq·h (511 keV annihilation, ~89% β+)
    primaryEnergy: 511,
  },
  "c11": {
    id: "c11",
    name: "Carbon-11",
    symbol: "¹¹C",
    halfLifeHours: 0.34, // 20.4 min
    gammaConstant: 0.148, // µSv·m²/MBq·h (511 keV annihilation, ~99.8% β+)
    primaryEnergy: 511,
  },
};

export const DEFAULT_EXAMINATIONS: Examination[] = [
  {
    id: "pet-fdg",
    name: "PET 종양검사 (¹⁸F-FDG)",
    nuclideId: "f18",
    defaultDoseMBq: 370,
    description: "종양, 염증, 심근 대사 평가 (포도당 유사체)",
    biologicalHalfLifeHours: 12, // FDG — 주로 소변 배설, 대사 포획
  },
  {
    id: "ga68-psma",
    name: "⁶⁸Ga-PSMA PET",
    nuclideId: "ga68",
    defaultDoseMBq: 185,
    description: "전립선암 PSMA 발현 평가",
    biologicalHalfLifeHours: 8, // PSMA-11 — 주로 신장 배설, 일부 종양 체류
  },
  {
    id: "ga68-dotatoc",
    name: "⁶⁸Ga-DOTATOC PET",
    nuclideId: "ga68",
    defaultDoseMBq: 185,
    description: "신경내분비종양 소마토스타틴 수용체 평가",
    biologicalHalfLifeHours: 6, // DOTATOC — 빠른 신장 배설, 일부 수용체 결합
  },
  {
    id: "f18-fmm",
    name: "¹⁸F-FMM (Flutemetamol) PET",
    nuclideId: "f18",
    defaultDoseMBq: 185,
    description: "뇌 아밀로이드 영상 (알츠하이머 진단 보조)",
    biologicalHalfLifeHours: 6, // Flutemetamol — 간 대사 + 소변 배설
  },
  {
    id: "c11-methionine",
    name: "¹¹C-Methionine PET",
    nuclideId: "c11",
    defaultDoseMBq: 555,
    description: "뇌종양 아미노산 대사 평가",
    biologicalHalfLifeHours: 2, // Methionine — 빠른 대사, 물리적 반감기가 지배적
  },
  {
    id: "bone-scan",
    name: "뼈검사 (⁹⁹ᵐTc-MDP)",
    nuclideId: "tc99m",
    defaultDoseMBq: 740,
    description: "골전이, 골절, 감염 등 평가",
    biologicalHalfLifeHours: 48, // MDP — 골 흡착 후 서서히 배설
  },
];

/** @deprecated — use DEFAULT_EXAMINATIONS + useExaminations hook */
export const EXAMINATIONS = DEFAULT_EXAMINATIONS;

/**
 * 검사별 환자 본인 선량 계수
 *
 * References:
 *  ICRP Publication 128: Ann. ICRP 44(2S), 2015 (Tc-99m, F-18 FDG)
 *  Afshar-Oromieh A et al., JNM 56:1697, 2015 (Ga-68 PSMA dosimetry)
 *  Sandström M et al., JNM 46:1023, 2005 (Ga-68 DOTATOC dosimetry)
 *  Koole M et al., EJNMMI 36:1636, 2009 (F-18 Flutemetamol dosimetry)
 *  Deloar HM et al., JNM 39:1169, 1998 (C-11 Methionine dosimetry)
 *  Mattsson S et al., Radiation Dose to Patients from Radiopharmaceuticals, 2015
 */
export const PATIENT_DOSE_COEFFICIENTS: Record<string, PatientDoseCoefficient> = {
  "pet-fdg": {
    // F-18 FDG — ICRP 128 Table A.2
    effectiveDosePerMBq: 0.019,
    criticalOrgan: "방광벽",
    organDosePerMBq: 0.17,
    excretionProfile: [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.10 },
      { timeHours: 2, cumulativeExcreted: 0.20 },
      { timeHours: 4, cumulativeExcreted: 0.30 },
      { timeHours: 6, cumulativeExcreted: 0.35 },
      { timeHours: 8, cumulativeExcreted: 0.38 },
      { timeHours: 12, cumulativeExcreted: 0.40 },
      { timeHours: 24, cumulativeExcreted: 0.42 },
    ],
  },
  "ga68-psma": {
    // Ga-68 PSMA-11 — Afshar-Oromieh et al., JNM 56:1697, 2015; Pfob et al., EJNMMI 2022
    effectiveDosePerMBq: 0.023,
    criticalOrgan: "신장",
    organDosePerMBq: 0.262,
    excretionProfile: [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 0.5, cumulativeExcreted: 0.15 },
      { timeHours: 1, cumulativeExcreted: 0.35 },
      { timeHours: 2, cumulativeExcreted: 0.55 },
      { timeHours: 3, cumulativeExcreted: 0.65 },
      { timeHours: 4, cumulativeExcreted: 0.72 },
      { timeHours: 6, cumulativeExcreted: 0.80 },
      { timeHours: 12, cumulativeExcreted: 0.88 },
    ],
  },
  "ga68-dotatoc": {
    // Ga-68 DOTATOC — Sandström 2005, Hartmann 2009
    effectiveDosePerMBq: 0.021,
    criticalOrgan: "비장",
    organDosePerMBq: 0.14,
    excretionProfile: [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 0.5, cumulativeExcreted: 0.20 },
      { timeHours: 1, cumulativeExcreted: 0.40 },
      { timeHours: 2, cumulativeExcreted: 0.60 },
      { timeHours: 3, cumulativeExcreted: 0.70 },
      { timeHours: 4, cumulativeExcreted: 0.78 },
      { timeHours: 6, cumulativeExcreted: 0.85 },
      { timeHours: 12, cumulativeExcreted: 0.92 },
    ],
  },
  "f18-fmm": {
    // F-18 Flutemetamol — Koole et al., JNM 50:818, 2009; FDA Vizamyl label
    effectiveDosePerMBq: 0.034,
    criticalOrgan: "담낭벽",
    organDosePerMBq: 0.287,
    excretionProfile: [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.05 },
      { timeHours: 2, cumulativeExcreted: 0.12 },
      { timeHours: 4, cumulativeExcreted: 0.22 },
      { timeHours: 6, cumulativeExcreted: 0.30 },
      { timeHours: 8, cumulativeExcreted: 0.35 },
      { timeHours: 12, cumulativeExcreted: 0.40 },
      { timeHours: 24, cumulativeExcreted: 0.50 },
    ],
  },
  "c11-methionine": {
    // C-11 Methionine — Deloar et al., EJNMMI 25:629, 1998
    effectiveDosePerMBq: 0.0053,
    criticalOrgan: "방광벽",
    organDosePerMBq: 0.027,
    excretionProfile: [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 0.17, cumulativeExcreted: 0.05 }, // 10min
      { timeHours: 0.33, cumulativeExcreted: 0.15 }, // 20min (1 half-life)
      { timeHours: 0.5, cumulativeExcreted: 0.25 },
      { timeHours: 1, cumulativeExcreted: 0.50 },
      { timeHours: 2, cumulativeExcreted: 0.75 },
      { timeHours: 4, cumulativeExcreted: 0.90 },
    ],
  },
  "bone-scan": {
    // Tc-99m MDP — ICRP 128 Table A.14
    effectiveDosePerMBq: 0.0057,
    criticalOrgan: "방광벽",
    organDosePerMBq: 0.049,
    excretionProfile: [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.10 },
      { timeHours: 2, cumulativeExcreted: 0.20 },
      { timeHours: 4, cumulativeExcreted: 0.35 },
      { timeHours: 6, cumulativeExcreted: 0.45 },
      { timeHours: 12, cumulativeExcreted: 0.55 },
      { timeHours: 24, cumulativeExcreted: 0.65 },
      { timeHours: 48, cumulativeExcreted: 0.70 },
      { timeHours: 72, cumulativeExcreted: 0.72 },
    ],
  },
};

/** 일상 방사선 비교 기준 (UNSCEAR 2008, ICRP 103) */
export const DOSE_COMPARISONS: DoseComparison[] = [
  { label: "흉부 X-ray 1회", doseMSv: 0.02, description: "일반 흉부 촬영" },
  { label: "자연 배경 방사선 (1일)", doseMSv: 0.0066, description: "연간 2.4 mSv / 365일" },
  { label: "자연 배경 방사선 (1년)", doseMSv: 2.4, description: "세계 평균 (UNSCEAR)" },
  { label: "복부 CT 1회", doseMSv: 8.0, description: "진단용 CT 스캔" },
  { label: "일반인 연간 선량한도", doseMSv: 1.0, description: "ICRP 103 권고" },
];

/** 대상별 선량률 기준 (µSv/h at 1m) */
export const DOSE_LIMITS: DoseLimit[] = [
  {
    id: "general-public",
    label: "일반인",
    doseRateLimit: 2.5, // 연간 1mSv 기준 환산 (~2.5 µSv/h)
    description: "일반 공중 접촉 가능 기준",
  },
  {
    id: "pregnant-child",
    label: "임산부/소아",
    doseRateLimit: 0.5, // 보다 보수적 기준
    description: "임산부 및 소아에 대한 보수적 기준",
  },
  {
    id: "caregiver",
    label: "간병인/보호자",
    doseRateLimit: 5.0, // 간병인은 좀 더 높은 기준 허용
    description: "환자 간병이 필요한 보호자 기준",
  },
];
