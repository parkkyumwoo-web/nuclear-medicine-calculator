import { describe, it, expect } from "vitest";
import type { ExcretionPoint } from "@/types/nuclide";
import {
  calcResidualActivity,
  calcDoseRate,
  calcSafeTime,
  generateDecayCurve,
  getElapsedHours,
  formatDuration,
  calcEffectiveHalfLife,
  adjustBiologicalHalfLife,
} from "../calculator";

describe("calcEffectiveHalfLife", () => {
  it("should return physical half-life when biological is undefined", () => {
    expect(calcEffectiveHalfLife(6.01)).toBe(6.01);
  });

  it("should return physical half-life when biological is 0", () => {
    expect(calcEffectiveHalfLife(6.01, 0)).toBe(6.01);
  });

  it("should calculate effective half-life correctly", () => {
    // T_eff = (6 × 48) / (6 + 48) = 288 / 54 ≈ 5.333
    const result = calcEffectiveHalfLife(6, 48);
    expect(result).toBeCloseTo(5.333, 2);
  });

  it("should be less than both physical and biological", () => {
    const physical = 6.01;
    const biological = 48;
    const effective = calcEffectiveHalfLife(physical, biological);
    expect(effective).toBeLessThan(physical);
    expect(effective).toBeLessThan(biological);
  });

  it("should equal half of physical when biological equals physical", () => {
    // T_eff = (T × T) / (T + T) = T/2
    const result = calcEffectiveHalfLife(10, 10);
    expect(result).toBe(5);
  });
});

describe("adjustBiologicalHalfLife", () => {
  it("should return base value for unspecified patient", () => {
    const result = adjustBiologicalHalfLife(48, {
      sex: "unspecified",
      age: null,
      weight: null,
    });
    expect(result).toBe(48);
  });

  it("should increase for elderly (60+)", () => {
    const result = adjustBiologicalHalfLife(48, {
      sex: "unspecified",
      age: 70,
      weight: null,
    });
    expect(result).toBeCloseTo(48 * 1.2, 2);
  });

  it("should decrease for children (<18)", () => {
    const result = adjustBiologicalHalfLife(48, {
      sex: "unspecified",
      age: 10,
      weight: null,
    });
    expect(result).toBeCloseTo(48 * 0.85, 2);
  });

  it("should decrease for low weight (<50kg)", () => {
    const result = adjustBiologicalHalfLife(48, {
      sex: "unspecified",
      age: null,
      weight: 45,
    });
    expect(result).toBeCloseTo(48 * 0.9, 2);
  });

  it("should increase for high weight (>90kg)", () => {
    const result = adjustBiologicalHalfLife(48, {
      sex: "unspecified",
      age: null,
      weight: 100,
    });
    expect(result).toBeCloseTo(48 * 1.15, 2);
  });

  it("should decrease for female", () => {
    const result = adjustBiologicalHalfLife(48, {
      sex: "female",
      age: null,
      weight: null,
    });
    expect(result).toBeCloseTo(48 * 0.95, 2);
  });

  it("should combine multiple factors", () => {
    // elderly female with high weight: 1.2 × 0.95 × 1.15 = 1.311
    const result = adjustBiologicalHalfLife(48, {
      sex: "female",
      age: 70,
      weight: 100,
    });
    expect(result).toBeCloseTo(48 * 1.2 * 0.95 * 1.15, 2);
  });
});

describe("calcResidualActivity", () => {
  it("should return half activity after one half-life", () => {
    // Tc-99m: 반감기 6.01h, 6.01시간 후 50%
    const result = calcResidualActivity(740, 6.01, 6.01);
    expect(result).toBeCloseTo(370, 0);
  });

  it("should return quarter activity after two half-lives", () => {
    const result = calcResidualActivity(740, 12.02, 6.01);
    expect(result).toBeCloseTo(185, 0);
  });

  it("should return full activity at time 0", () => {
    const result = calcResidualActivity(740, 0, 6.01);
    expect(result).toBe(740);
  });

  it("should work with F-18 half-life", () => {
    // F-18: 반감기 1.83h
    const result = calcResidualActivity(370, 1.83, 1.83);
    expect(result).toBeCloseTo(185, 0);
  });

  it("should work with I-131 half-life", () => {
    // I-131: 반감기 192.48h (8.02일)
    const result = calcResidualActivity(3700, 192.48, 192.48);
    expect(result).toBeCloseTo(1850, 0);
  });
});

describe("calcDoseRate", () => {
  it("should calculate dose rate correctly at 1m", () => {
    // Tc-99m: Γ=0.0195, 740 MBq at 1m
    const result = calcDoseRate(0.0195, 740, 1);
    expect(result).toBeCloseTo(14.43, 1);
  });

  it("should follow inverse square law", () => {
    const at1m = calcDoseRate(0.0195, 740, 1);
    const at2m = calcDoseRate(0.0195, 740, 2);
    expect(at1m / at2m).toBeCloseTo(4, 1);
  });

  it("should throw for zero distance", () => {
    expect(() => calcDoseRate(0.0195, 740, 0)).toThrow("Distance must be positive");
  });

  it("should throw for negative distance", () => {
    expect(() => calcDoseRate(0.0195, 740, -1)).toThrow("Distance must be positive");
  });
});

describe("calcSafeTime", () => {
  it("should return 0 when already below limit", () => {
    // Very low activity
    const result = calcSafeTime(1, 0.0195, 2.5, 1, 6.01);
    expect(result).toBe(0);
  });

  it("should calculate correct safe time for Tc-99m bone scan", () => {
    // Tc-99m 740 MBq, Γ=0.0195, limit=2.5 µSv/h, 1m, T½=6.01h
    // Initial dose rate = 0.0195 × 740 / 1 = 14.43 µSv/h
    // ratio = 14.43 / 2.5 = 5.772
    // t = 6.01 × log₂(5.772) ≈ 6.01 × 2.529 ≈ 15.2h
    const result = calcSafeTime(740, 0.0195, 2.5, 1, 6.01);
    expect(result).toBeGreaterThan(14);
    expect(result).toBeLessThan(17);
  });

  it("should return shorter time for larger distance", () => {
    const at1m = calcSafeTime(740, 0.0195, 2.5, 1, 6.01);
    const at2m = calcSafeTime(740, 0.0195, 2.5, 2, 6.01);
    expect(at2m).toBeLessThan(at1m);
  });

  it("should return shorter safe time when using effective half-life", () => {
    const physicalHL = 6.01;
    const effectiveHL = calcEffectiveHalfLife(physicalHL, 48);
    const safePhysical = calcSafeTime(740, 0.0195, 2.5, 1, physicalHL);
    const safeEffective = calcSafeTime(740, 0.0195, 2.5, 1, effectiveHL);
    expect(safeEffective).toBeLessThan(safePhysical);
  });

  it("should return shorter safe time with excretion profile", () => {
    // F-18 FDG: physical HL=1.83h, 370 MBq, 1m
    const physicalHL = 1.83;
    const excretionProfile: ExcretionPoint[] = [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.10 },
      { timeHours: 2, cumulativeExcreted: 0.20 },
      { timeHours: 4, cumulativeExcreted: 0.30 },
      { timeHours: 6, cumulativeExcreted: 0.35 },
      { timeHours: 12, cumulativeExcreted: 0.40 },
    ];

    const withoutExcretion = calcSafeTime(370, 0.143, 2.5, 1, physicalHL);
    const withExcretion = calcSafeTime(370, 0.143, 2.5, 1, physicalHL, excretionProfile);

    expect(withExcretion).toBeLessThan(withoutExcretion);
    expect(withExcretion).toBeGreaterThan(0);
  });

  it("should fall back to analytical solution with empty excretion profile", () => {
    const result = calcSafeTime(740, 0.0195, 2.5, 1, 6.01, []);
    const expected = calcSafeTime(740, 0.0195, 2.5, 1, 6.01);
    expect(result).toBe(expected);
  });

  it("should return 0 with excretion profile when already safe", () => {
    const excretionProfile: ExcretionPoint[] = [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.50 },
    ];
    const result = calcSafeTime(1, 0.0195, 2.5, 1, 6.01, excretionProfile);
    expect(result).toBe(0);
  });
});

describe("generateDecayCurve", () => {
  it("should generate correct number of points", () => {
    const data = generateDecayCurve(740, 6.01, 0.0195, 1, 24, 48);
    expect(data).toHaveLength(49); // 0 to 48 inclusive
  });

  it("should start with initial activity", () => {
    const data = generateDecayCurve(740, 6.01, 0.0195, 1, 24);
    expect(data[0].activityMBq).toBe(740);
    expect(data[0].timeHours).toBe(0);
  });

  it("should have decreasing activity", () => {
    const data = generateDecayCurve(740, 6.01, 0.0195, 1, 24);
    for (let i = 1; i < data.length; i++) {
      expect(data[i].activityMBq).toBeLessThan(data[i - 1].activityMBq);
    }
  });

  it("should produce lower activity with excretion profile", () => {
    const excretionProfile: ExcretionPoint[] = [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.10 },
      { timeHours: 2, cumulativeExcreted: 0.20 },
      { timeHours: 6, cumulativeExcreted: 0.35 },
      { timeHours: 12, cumulativeExcreted: 0.40 },
    ];
    const hl = 1.83; // F-18 physical half-life

    const withoutExcretion = generateDecayCurve(370, hl, 0.143, 1, 6, 12);
    const withExcretion = generateDecayCurve(370, hl, 0.143, 1, 6, 12, excretionProfile);

    // t=0에서 동일
    expect(withExcretion[0].activityMBq).toBe(withoutExcretion[0].activityMBq);

    // t>0에서 배설 포함 시 더 낮은 activity
    for (let i = 1; i < withExcretion.length; i++) {
      expect(withExcretion[i].activityMBq).toBeLessThanOrEqual(withoutExcretion[i].activityMBq);
    }
  });

  it("should have decreasing activity with excretion profile", () => {
    const excretionProfile: ExcretionPoint[] = [
      { timeHours: 0, cumulativeExcreted: 0 },
      { timeHours: 1, cumulativeExcreted: 0.10 },
      { timeHours: 4, cumulativeExcreted: 0.30 },
      { timeHours: 12, cumulativeExcreted: 0.40 },
    ];
    const data = generateDecayCurve(370, 1.83, 0.143, 1, 12, 24, excretionProfile);
    for (let i = 1; i < data.length; i++) {
      expect(data[i].activityMBq).toBeLessThanOrEqual(data[i - 1].activityMBq);
    }
  });
});

describe("getElapsedHours", () => {
  it("should calculate elapsed time in hours", () => {
    const start = new Date("2024-01-01T08:00:00");
    const now = new Date("2024-01-01T14:00:00");
    expect(getElapsedHours(start, now)).toBeCloseTo(6, 5);
  });
});

describe("formatDuration", () => {
  it("should format hours and minutes", () => {
    expect(formatDuration(2.5)).toBe("2시간 30분");
  });

  it("should handle days", () => {
    expect(formatDuration(25)).toBe("1일 1시간");
  });

  it("should return safe message for zero", () => {
    expect(formatDuration(0)).toBe("현재 안전");
  });

  it("should return safe message for negative", () => {
    expect(formatDuration(-1)).toBe("현재 안전");
  });
});
