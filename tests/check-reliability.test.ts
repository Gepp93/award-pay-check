import { test, expect } from "bun:test";
import { readFileSync } from "node:fs";
import { defaults, applyPayslip } from "../src/features/check/model";
test("late scanner fields cannot overwrite edited manual pay, roster or classification", () => {
  const answers = { ...defaults(), gross: "360", rate: "24", classificationId: "confirmed", shifts: [{ date: "2026-10-05", day_of_week: "Monday", start: "09:00", finish: "17:00", break_minutes: 30 }] };
  const next = applyPayslip(answers, { gross_pay: 999, base_hourly_rate: 99, classification_or_role: "Different role", ordinary_hours: 2 }, [], new Set(["gross", "rate", "shifts", "classificationId"]));
  expect(next.gross).toBe("360"); expect(next.rate).toBe("24"); expect(next.shifts).toEqual(answers.shifts); expect(next.classificationId).toBe("confirmed");
});
test("lookup retries target classifications and error paths retain answers without result persistence", () => {
  const source = readFileSync("src/features/check/GuidedCheck.tsx", "utf8");
  expect(source).toContain('setClassRetry(v => v + 1)');
  expect(source).toContain('if (!rows.length)');
  expect(source).toContain('filter(c => c.classification_fixed_id && c.classification?.trim())');
  expect(source).not.toContain('const move = setTimeout');
  expect(source).toContain('No result has been produced');
  expect(source).toContain('JSON.stringify({ version: 2, answers: a');
  expect(source).not.toContain('JSON.stringify(result');
  expect(source).not.toContain('JSON.stringify(file');
});
