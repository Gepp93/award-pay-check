import { expect, test } from "bun:test";
import { estimateSegment } from "../src/features/v2/penaltyArithmetic";
const calculate = (rate: string, hours: string, multiplier: string) => estimateSegment({ rate, hours, multiplier });
test("fictional confirmed $30 × 1.5 × 4 gives $180 total, $120 base and $60 extra", () => {
  expect(calculate("30", "4", "1.5").result).toEqual({ grossCents: 18000, baseCents: 12000, extraCents: 6000 });
});
test("total multiplier is not an additional percentage and loading is never stacked", () => {
  expect(calculate("30", "4", "1").result).toEqual({ grossCents: 12000, baseCents: 12000, extraCents: 0 });
});
test("empty initial inputs never produce an estimate", () => {
  expect(calculate("", "", "").result).toBeUndefined();
  expect(Object.keys(calculate("", "", "").errors)).toHaveLength(3);
});
test("finite nonnegative inputs and a multiplier at least one are required", () => {
  for (const rate of ["-1", "NaN", "Infinity", "1e3", "30abc", "0x10"]) expect(calculate(rate, "4", "1.5").errors.rate).toBeDefined();
  expect(calculate("30", "-1", "1.5").errors.hours).toBeDefined();
  expect(calculate("30", "4", "0.99").errors.multiplier).toBeDefined();
  expect(calculate("0", "0", "1").result).toEqual({ grossCents: 0, baseCents: 0, extraCents: 0 });
});
test("single-segment safety bounds are enforced inclusively", () => {
  expect(calculate("1000", "24", "5").result?.grossCents).toBe(12000000);
  expect(calculate("1000.01", "4", "1.5").errors.rate).toBeDefined();
  expect(calculate("30", "24.01", "1.5").errors.hours).toBeDefined();
  expect(calculate("30", "4", "5.01").errors.multiplier).toBeDefined();
});
test("amounts round to cents and the displayed difference reconciles", () => {
  expect(calculate("30.125", "1", "1.5").result).toEqual({ grossCents: 4519, baseCents: 3013, extraCents: 1506 });
});
