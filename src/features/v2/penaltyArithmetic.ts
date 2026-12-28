/** Local arithmetic only: no award/rate discovery or engine integration. */
export const SEGMENT_LIMITS = { rate: 1000, hours: 24, multiplier: 5 } as const;
export type SegmentInput = { rate: string; hours: string; multiplier: string };
export type SegmentResult = { grossCents: number; baseCents: number; extraCents: number };
export function estimateSegment(input: SegmentInput): { result?: SegmentResult; errors: Partial<Record<keyof SegmentInput, string>> } {
  const errors: Partial<Record<keyof SegmentInput, string>> = {};
  const values = {} as Record<keyof SegmentInput, number>;
  for (const key of ["rate", "hours", "multiplier"] as const) {
    const text = input[key].trim(), value = Number(text);
    const min = key === "multiplier" ? 1 : 0;
    if (!text || !/^\d+(?:\.\d+)?$/.test(text) || !Number.isFinite(value) || value < min || value > SEGMENT_LIMITS[key]) {
      errors[key] = `Enter a number from ${min} to ${SEGMENT_LIMITS[key]}${key === "rate" ? " (AUD)" : ""}.`;
    }
    values[key] = value;
  }
  if (Object.keys(errors).length) return { errors };
  // Round displayed amounts to cents once; difference reconciles the displayed amounts.
  const baseCents = Math.round((values.rate * values.hours + Number.EPSILON) * 100);
  const grossCents = Math.round((values.rate * values.hours * values.multiplier + Number.EPSILON) * 100);
  return { errors, result: { baseCents, grossCents, extraCents: grossCents - baseCents } };
}
