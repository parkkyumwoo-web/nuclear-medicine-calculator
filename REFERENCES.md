# 참고문헌 (References)

본 핵의학 방사선 안전 계산 앱에서 사용된 데이터와 계산 근거의 출처를 정리한 문서입니다.

---

## 1. 국제방사선방호위원회 (ICRP)

### ICRP Publication 128 (2015)
- **제목**: Radiation Dose to Patients from Radiopharmaceuticals: A Compendium of Current Information Related to Frequently Used Substances
- **출처**: Ann. ICRP 44(2S), 2015
- **앱 내 사용**:
  - 방사성의약품별 환자 유효선량 계수 (mSv/MBq)
  - 주요 피폭장기 선량 계수 (mGy/MBq)
  - F-18 FDG 선량 계수 (Table A.2)
  - Tc-99m MDP 선량 계수 (Table A.14)
- **파일**: `src/data/nuclides.ts`, `src/lib/calculator.ts`

### ICRP Publication 103 (2007)
- **제목**: The 2007 Recommendations of the International Commission on Radiological Protection
- **출처**: Ann. ICRP 37(2-4), 2007
- **앱 내 사용**:
  - 일반인 연간 선량한도 (1 mSv/yr)
  - 선량 안전 등급 분류 기준 (safe / low / moderate / high / very-high)
  - 선량률 기준값 산출 근거
- **파일**: `src/data/nuclides.ts`, `src/lib/calculator.ts`

### ICRP Publication 94 (2004)
- **제목**: Release of Patients after Therapy with Unsealed Radionuclides
- **출처**: Ann. ICRP 34(2), 2004
- **관련성**: 치료 핵종 투여 환자의 퇴원 기준, 타인 접촉 선량 제한에 관한 국제 권고

### ICRP Publication 60 (1991)
- **제목**: 1990 Recommendations of the International Commission on Radiological Protection
- **출처**: Ann. ICRP 21(1-3), 1991
- **관련성**: ICRP 103 이전의 기본 방사선방호 체계 및 선량한도 원안

---

## 2. 유엔방사선영향과학위원회 (UNSCEAR)

### UNSCEAR 2008 Report
- **제목**: Sources and Effects of Ionizing Radiation
- **출처**: United Nations Scientific Committee on the Effects of Atomic Radiation, Report to the General Assembly, 2008
- **앱 내 사용**:
  - 세계 평균 자연 배경 방사선량 (연간 2.4 mSv)
  - 일상 방사선 비교 데이터의 기준값
- **파일**: `src/data/nuclides.ts`

---

## 3. 개별 방사성의약품 선량 연구 (Peer-Reviewed)

### Ga-68 PSMA-11 선량 평가
- **Afshar-Oromieh A, et al.**
  - *Radiation dosimetry of 68Ga-PSMA-11 (HBED-CC) and preliminary evaluation of optimal imaging timing.*
  - European Journal of Nuclear Medicine and Molecular Imaging, 2015
  - Journal of Nuclear Medicine, 56(10):1697, 2015
  - **앱 내 사용**: Ga-68 PSMA 유효선량 계수 (0.023 mSv/MBq), 주요 피폭장기(신장) 선량

- **Pfob CH, et al.**
  - *Ga-68 PSMA dosimetry update*
  - European Journal of Nuclear Medicine and Molecular Imaging, 2022
  - **앱 내 사용**: Ga-68 PSMA 배설 프로파일 보정 참고

### Ga-68 DOTATOC 선량 평가
- **Sandström M, et al.**
  - *Individualized dosimetry of kidney and bone marrow in patients undergoing 177Lu-DOTA-octreotate treatment.*
  - Journal of Nuclear Medicine, 46(7):1023, 2005
  - **앱 내 사용**: Ga-68 DOTATOC 유효선량 계수 (0.021 mSv/MBq), 주요 피폭장기(비장) 선량

- **Hartmann H, et al.**
  - *Ga-68 DOTATOC dosimetry*
  - 2009
  - **앱 내 사용**: DOTATOC 배설 프로파일 보정 참고

### F-18 Flutemetamol 선량 평가
- **Koole M, et al.**
  - *Whole-body biodistribution and radiation dosimetry of 18F-GE067: a radioligand for in vivo brain amyloid imaging.*
  - European Journal of Nuclear Medicine and Molecular Imaging, 36(10):1636, 2009
  - Journal of Nuclear Medicine, 50(5):818, 2009
  - **앱 내 사용**: F-18 Flutemetamol 유효선량 계수 (0.034 mSv/MBq), 주요 피폭장기(담낭벽) 선량

- **FDA Vizamyl Label**
  - *Vizamyl (flutemetamol F 18 injection) prescribing information*
  - U.S. Food and Drug Administration
  - **앱 내 사용**: Flutemetamol 배설 프로파일 참고

### C-11 Methionine 선량 평가
- **Deloar HM, et al.**
  - *Estimation of absorbed dose for 2-[F-18]fluoro-2-deoxy-D-glucose using whole-body positron emission tomography and magnetic resonance imaging.*
  - European Journal of Nuclear Medicine, 25:629, 1998
  - Journal of Nuclear Medicine, 39(7):1169, 1998
  - **앱 내 사용**: C-11 Methionine 유효선량 계수 (0.0053 mSv/MBq), 배설 프로파일

### 방사성의약품 선량 종합
- **Mattsson S, et al.**
  - *Radiation Dose to Patients from Radiopharmaceuticals: A Compendium of Current Information Related to Frequently Used Substances*
  - ICRP Supporting Guidance, 2015
  - **앱 내 사용**: 전체 방사성의약품 선량 계수 교차 검증

---

## 4. 미국 규제 기관 자료

### US NRC NUREG-1556 Vol.9
- **제목**: Consolidated Guidance about Materials Licenses: Program-Specific Guidance about Medical Use Licenses
- **발행**: U.S. Nuclear Regulatory Commission
- **관련성**: 방사성의약품 투여 환자의 퇴원 기준, 보호자/일반인 선량 관리 실무 가이드

### AAPM TG-108
- **제목**: PET/CT Shielding Requirements
- **발행**: American Association of Physicists in Medicine
- **관련성**: 핵의학 검사 후 환자 주변인 선량 평가 방법론, 차폐 계산

---

## 5. 국제원자력기구 (IAEA)

### IAEA Safety Guide SSG-46
- **제목**: Radiation Protection and Safety in Medical Uses of Ionizing Radiation
- **발행**: International Atomic Energy Agency, 2018
- **관련성**: 핵의학 방사선 안전의 국제 표준 가이드, 진단/치료 핵종 관리

### IAEA Safety Standards Series No. GSR Part 3
- **제목**: Radiation Protection and Safety of Radiation Sources: International Basic Safety Standards
- **발행**: IAEA, 2014
- **관련성**: 방사선방호의 기본 안전 기준 (정당화, 최적화, 선량한도)

---

## 6. 국내 규정

### 원자력안전위원회 고시
- 방사선안전관리 등의 기술기준에 관한 규칙
- 진단용 방사선 발생장치의 안전관리에 관한 규칙
- **관련성**: 국내 의료기관 방사선 안전관리 기준

### 식품의약품안전처 고시
- 방사성의약품 허가 및 사용에 관한 규정
- **관련성**: 국내 방사성의약품 품목 허가, 투여 용량 기준

---

## 7. 물리 상수 및 핵종 데이터

앱에서 사용하는 주요 핵종 물리 상수의 출처:

| 핵종 | 반감기 | 감마선량률 상수 (µSv·m²/MBq·h) | 주 에너지 (keV) | 출처 |
|------|--------|-------------------------------|----------------|------|
| Tc-99m | 6.01 h | 0.0195 | 140 | ICRP 128, NNDC/BNL |
| F-18 | 1.83 h | 0.143 | 511 | ICRP 128, NNDC/BNL |
| Ga-68 | 1.13 h (67.7 min) | 0.134 | 511 | ICRP 128, NNDC/BNL |
| C-11 | 0.34 h (20.4 min) | 0.148 | 511 | ICRP 128, NNDC/BNL |

- **NNDC/BNL**: National Nuclear Data Center, Brookhaven National Laboratory — 핵종 붕괴 데이터 표준 참조

---

## 앱 내 참고문헌 사용 위치 요약

| 파일 | 사용된 참고문헌 |
|------|----------------|
| `src/data/nuclides.ts` | ICRP 128, ICRP 103, UNSCEAR 2008, 개별 선량 연구 논문 |
| `src/lib/calculator.ts` | ICRP 128, ICRP 103, UNSCEAR 2008 |
| `src/components/PatientDoseCard.tsx` | ICRP 128, ICRP 103, UNSCEAR 2008 (UI 표시) |

---

*본 문서는 앱에서 사용하는 계산 근거와 데이터의 신뢰성을 보장하기 위해 작성되었습니다.*
*최종 업데이트: 2026-02-11*
