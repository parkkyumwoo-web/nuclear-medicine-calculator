/** 핵종 기본 정보 */
export interface Nuclide {
  id: string;
  name: string;
  symbol: string;
  halfLifeHours: number;
  /** 감마선량률 상수 (µSv·m²/MBq·h) */
  gammaConstant: number;
  /** 주요 감마선 에너지 (keV) */
  primaryEnergy: number;
}

/** 검사 종류 */
export interface Examination {
  id: string;
  name: string;
  nuclideId: string;
  /** 표준 투여량 (MBq) */
  defaultDoseMBq: number;
  description: string;
  /** 기본 생물학적 반감기 (hours) — 없으면 물리적 반감기만 사용 */
  biologicalHalfLifeHours?: number;
}

/** 검사 + 메타 정보 (내장 vs 사용자 정의 구분) */
export interface ExaminationWithMeta extends Examination {
  builtIn: boolean;
}

/** 환자 정보 (유효반감기 보정용) */
export interface PatientInfo {
  sex: "male" | "female" | "unspecified";
  age: number | null;
  weight: number | null;
}

/** 대상별 선량 기준 */
export interface DoseLimit {
  id: string;
  label: string;
  /** µSv/h 기준 선량률 */
  doseRateLimit: number;
  description: string;
}

/** 계산 입력 파라미터 */
export interface CalculationInput {
  examinationId: string;
  administeredDoseMBq: number;
  administrationTime: Date;
  distanceM: number;
}

/** 감쇠 곡선 데이터 포인트 */
export interface DecayDataPoint {
  timeHours: number;
  activityMBq: number;
  doseRateUsvH: number;
}

/** 검사별 환자 본인 선량 계수 (ICRP 128 기반) */
export interface PatientDoseCoefficient {
  /** 유효선량 계수 (mSv/MBq) — ICRP Publication 128 */
  effectiveDosePerMBq: number;
  /** 주요 피폭 장기 */
  criticalOrgan: string;
  /** 장기 선량 계수 (mGy/MBq) */
  organDosePerMBq: number;
  /** 소변 배설 비율 시간 데이터 (시간, 누적배설비율 0-1) */
  excretionProfile: ExcretionPoint[];
}

/** 배설 곡선 데이터 포인트 */
export interface ExcretionPoint {
  /** 투여 후 경과 시간 (hours) */
  timeHours: number;
  /** 누적 배설 비율 (0-1) */
  cumulativeExcreted: number;
}

/** 선량 안전 등급 */
export type DoseSafetyLevel = "safe" | "low" | "moderate" | "high" | "very-high";

/** 일상 방사선 비교 기준 */
export interface DoseComparison {
  label: string;
  doseMSv: number;
  description: string;
}
