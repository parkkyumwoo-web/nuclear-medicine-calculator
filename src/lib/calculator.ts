import type { DecayDataPoint, PatientInfo, PatientDoseCoefficient, ExcretionPoint, DoseSafetyLevel } from "@/types/nuclide";

/**
 * 유효반감기 계산: T_eff = (T_phys × T_bio) / (T_phys + T_bio)
 * @param physicalHL - 물리적 반감기 (hours)
 * @param biologicalHL - 생물학적 반감기 (hours), undefined면 물리적만 사용
 * @returns 유효 반감기 (hours)
 */
export function calcEffectiveHalfLife(
  physicalHL: number,
  biologicalHL?: number,
): number {
  if (biologicalHL == null || biologicalHL <= 0) return physicalHL;
  return (physicalHL * biologicalHL) / (physicalHL + biologicalHL);
}

/**
 * 연령/체중/성별 기반 생물학적 반감기 보정
 * - 고령(60+): 신장 기능 저하 → 배설 느림 → ×1.2
 * - 소아(<18): 대사 빠름 → ×0.85
 * - 저체중(<50kg): 분포 부피 작음 → ×0.9
 * - 비만(>90kg): 분포 부피 큼 → ×1.15
 * - 여성: 일반적으로 약간 빠른 배설 → ×0.95
 * @returns 보정된 생물학적 반감기 (hours)
 */
export function adjustBiologicalHalfLife(
  baseHL: number,
  patient: PatientInfo,
): number {
  let factor = 1.0;

  if (patient.age != null) {
    if (patient.age >= 60) factor *= 1.2;
    else if (patient.age < 18) factor *= 0.85;
  }

  if (patient.weight != null) {
    if (patient.weight < 50) factor *= 0.9;
    else if (patient.weight > 90) factor *= 1.15;
  }

  if (patient.sex === "female") {
    factor *= 0.95;
  }

  return baseHL * factor;
}

/**
 * 잔류 방사능 계산: A(t) = A₀ × (1/2)^(t/T½)
 * @param a0 - 초기 방사능 (MBq)
 * @param elapsedHours - 경과 시간 (hours)
 * @param halfLifeHours - 반감기 (hours)
 * @returns 잔류 방사능 (MBq)
 */
export function calcResidualActivity(
  a0: number,
  elapsedHours: number,
  halfLifeHours: number,
): number {
  return a0 * Math.pow(0.5, elapsedHours / halfLifeHours);
}

/**
 * 선량률 계산: Ḋ = Γ × A / d²
 * @param gammaConstant - 감마선량률 상수 (µSv·m²/MBq·h)
 * @param activityMBq - 방사능 (MBq)
 * @param distanceM - 거리 (m)
 * @returns 선량률 (µSv/h)
 */
export function calcDoseRate(
  gammaConstant: number,
  activityMBq: number,
  distanceM: number,
): number {
  if (distanceM <= 0) throw new Error("Distance must be positive");
  return (gammaConstant * activityMBq) / (distanceM * distanceM);
}

/**
 * 안전 시점 계산: 선량률이 기준 이하로 떨어지는 시간
 *
 * 배설 프로파일이 없는 경우 (해석적 풀이):
 *   Ḋ(t) = Γ × A₀ × (1/2)^(t/T½) / d² ≤ limit
 *   → t = T½ × log₂(Γ × A₀ / (limit × d²))
 *
 * 배설 프로파일이 있는 경우 (binary search):
 *   Ḋ(t) = Γ × A₀ × (1 - excreted(t)) × (1/2)^(t/T_phys) / d² ≤ limit
 *   배설 프로파일이 생물학적 제거를 포함하므로 물리적 반감기만 사용
 *
 * @param a0 - 초기 방사능 (MBq)
 * @param gammaConstant - 감마선량률 상수 (µSv·m²/MBq·h)
 * @param doseLimitUsvH - 선량률 기준 (µSv/h)
 * @param distanceM - 거리 (m)
 * @param halfLifeHours - 반감기 (hours). 배설 프로파일 있으면 물리적 반감기, 없으면 유효반감기
 * @param excretionProfile - 배설 프로파일 (optional)
 * @returns 안전 시점까지의 시간 (hours), 이미 안전하면 0
 */
export function calcSafeTime(
  a0: number,
  gammaConstant: number,
  doseLimitUsvH: number,
  distanceM: number,
  halfLifeHours: number,
  excretionProfile?: ExcretionPoint[],
): number {
  const initialDoseRate = calcDoseRate(gammaConstant, a0, distanceM);

  // 이미 기준 이하라면 0 반환
  if (initialDoseRate <= doseLimitUsvH) return 0;

  // 해석적 풀이 (배설 프로파일 없는 경우의 해, upper bound로도 사용)
  const ratio = initialDoseRate / doseLimitUsvH;
  const analyticalTime = halfLifeHours * Math.log2(ratio);

  if (!excretionProfile || excretionProfile.length === 0) {
    return analyticalTime;
  }

  // Binary search: 배설에 의한 체내 방사능 감소를 반영
  // f(t) = Γ × A₀ × (1 - excreted(t)) × (1/2)^(t/T_phys) / d² 는 단조감소
  let lo = 0;
  let hi = analyticalTime * 1.5;
  const precision = 0.01; // hours

  while (hi - lo > precision) {
    const mid = (lo + hi) / 2;
    const excreted = interpolateExcretion(mid, excretionProfile);
    const activity = a0 * (1 - excreted) * Math.pow(0.5, mid / halfLifeHours);
    const doseRate = calcDoseRate(gammaConstant, activity, distanceM);

    if (doseRate > doseLimitUsvH) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return hi;
}

/**
 * 감쇠 곡선 데이터 생성
 *
 * 배설 프로파일이 있는 경우:
 *   A(t) = A₀ × (1 - excreted(t)) × (1/2)^(t/T_phys)
 * 없는 경우:
 *   A(t) = A₀ × (1/2)^(t/T½)
 *
 * @param a0 - 초기 방사능 (MBq)
 * @param halfLifeHours - 반감기 (hours). 배설 프로파일 있으면 물리적 반감기, 없으면 유효반감기
 * @param gammaConstant - 감마선량률 상수 (µSv·m²/MBq·h)
 * @param distanceM - 거리 (m)
 * @param totalHours - 총 시간 범위 (hours)
 * @param points - 데이터 포인트 수
 * @param excretionProfile - 배설 프로파일 (optional)
 * @returns DecayDataPoint 배열
 */
export function generateDecayCurve(
  a0: number,
  halfLifeHours: number,
  gammaConstant: number,
  distanceM: number,
  totalHours: number,
  points: number = 100,
  excretionProfile?: ExcretionPoint[],
): DecayDataPoint[] {
  const data: DecayDataPoint[] = [];
  const step = totalHours / points;
  const hasExcretion = excretionProfile && excretionProfile.length > 0;

  for (let i = 0; i <= points; i++) {
    const t = i * step;
    let activity: number;

    if (hasExcretion) {
      const excreted = interpolateExcretion(t, excretionProfile);
      activity = a0 * (1 - excreted) * Math.pow(0.5, t / halfLifeHours);
    } else {
      activity = calcResidualActivity(a0, t, halfLifeHours);
    }

    const doseRate = calcDoseRate(gammaConstant, activity, distanceM);
    data.push({
      timeHours: Math.round(t * 100) / 100,
      activityMBq: Math.round(activity * 100) / 100,
      doseRateUsvH: Math.round(doseRate * 1000) / 1000,
    });
  }

  return data;
}

/**
 * 경과 시간 계산 (시간 단위)
 */
export function getElapsedHours(administrationTime: Date, now: Date): number {
  return (now.getTime() - administrationTime.getTime()) / (1000 * 60 * 60);
}

/**
 * 환자 본인 유효선량 계산 (mSv)
 * effectiveDose = administeredDose(MBq) × doseCoefficient(mSv/MBq)
 * ICRP Publication 128 기반
 */
export function calcPatientEffectiveDose(
  administeredDoseMBq: number,
  doseCoefficient: number, // mSv/MBq
): number {
  return administeredDoseMBq * doseCoefficient;
}

/**
 * 환자 본인 주요 장기 선량 계산 (mGy)
 */
export function calcPatientOrganDose(
  administeredDoseMBq: number,
  organDoseCoefficient: number, // mGy/MBq
): number {
  return administeredDoseMBq * organDoseCoefficient;
}

/**
 * 체내 잔류 비율 계산 (배설 프로파일 기반)
 * 유효반감기에 따른 물리적 붕괴 + 생물학적 배설을 결합
 *
 * 체내 잔류 방사능 = (1 - 배설비율) × 물리적붕괴비율
 *
 * @param elapsedHours 경과 시간
 * @param effectiveHL 유효반감기
 * @param excretionProfile 배설 프로파일 (optional)
 * @returns 체내 잔류 비율 (0-1)
 */
export function calcRetainedFraction(
  elapsedHours: number,
  effectiveHL: number,
  excretionProfile?: ExcretionPoint[],
): number {
  // 유효반감기 기반 붕괴
  const decayFraction = Math.pow(0.5, elapsedHours / effectiveHL);

  if (!excretionProfile || excretionProfile.length === 0) {
    return decayFraction;
  }

  // 배설 프로파일에서 선형 보간으로 누적 배설비율 추정
  const excreted = interpolateExcretion(elapsedHours, excretionProfile);
  // 체내 잔류 = 배설되지 않은 비율 × 물리적 붕괴 고려
  // 이미 유효반감기가 물리+생물을 통합하므로, 배설 프로파일은 참고 비율로 표시
  return Math.max(0, 1 - excreted);
}

/**
 * 배설 프로파일 선형 보간
 */
export function interpolateExcretion(
  timeHours: number,
  profile: ExcretionPoint[],
): number {
  if (timeHours <= 0) return 0;

  const sorted = [...profile].sort((a, b) => a.timeHours - b.timeHours);

  // 마지막 데이터 포인트 이후
  const last = sorted[sorted.length - 1];
  if (timeHours >= last.timeHours) return last.cumulativeExcreted;

  // 구간 보간
  for (let i = 0; i < sorted.length - 1; i++) {
    const p0 = sorted[i];
    const p1 = sorted[i + 1];
    if (timeHours >= p0.timeHours && timeHours <= p1.timeHours) {
      const ratio = (timeHours - p0.timeHours) / (p1.timeHours - p0.timeHours);
      return p0.cumulativeExcreted + ratio * (p1.cumulativeExcreted - p0.cumulativeExcreted);
    }
  }

  return 0;
}

/**
 * 선량 안전 등급 판정 (ICRP 103 기반 색상 분류)
 *
 * - safe:      < 1 mSv   (자연 배경 1년치 이하, 무시 가능)
 * - low:       1-3 mSv   (자연 배경 수준)
 * - moderate:  3-10 mSv  (진단 CT 수준)
 * - high:      10-50 mSv (높은 진단 선량)
 * - very-high: > 50 mSv  (치료 수준)
 *
 * Reference: ICRP 103 (2007), UNSCEAR 2008 Report
 */
export function getDoseSafetyLevel(effectiveDoseMSv: number): DoseSafetyLevel {
  if (effectiveDoseMSv < 1) return "safe";
  if (effectiveDoseMSv < 3) return "low";
  if (effectiveDoseMSv < 10) return "moderate";
  if (effectiveDoseMSv < 50) return "high";
  return "very-high";
}

/**
 * 시간을 읽기 쉬운 형태로 변환
 */
export function formatDuration(hours: number): string {
  if (hours <= 0) return "현재 안전";

  const days = Math.floor(hours / 24);
  const remainingHours = Math.floor(hours % 24);
  const minutes = Math.round((hours % 1) * 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}일`);
  if (remainingHours > 0) parts.push(`${remainingHours}시간`);
  if (minutes > 0 && days === 0) parts.push(`${minutes}분`);

  return parts.join(" ") || "1분 미만";
}
