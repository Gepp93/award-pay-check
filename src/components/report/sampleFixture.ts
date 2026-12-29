/** Fictional, illustrative arithmetic only. These are NOT official award rates. */
export const sampleFixture = {
  result: {
    illustrative: true,
    awardName: "Illustrative award (not an official rate claim)", classification: "Illustrative classification", baseRate: 30,
    actualPaid: 360, awardPayTotal: 450, underpayment: 90,
    reasons: ["Illustrative comparison: 15 recorded hours at $30/hr totals $450, compared with $360 aggregate actual paid."],
    potentialAllowances: [],
    samplePack: { contact: "Payroll team (fictional)", name: "Sam Example (fictional)", respondBy: "2026-10-23" },
    shiftResults: ["2026-10-05", "2026-10-06"].map(date => ({
      shift: { date, start: "09:00", finish: "17:00", break_minutes: 30 },
      baseRate: 30, awardPayTotal: 225, breakdown: { totalHoursPaid: 7.5 },
    })),
  },
  shiftDetails: { date: "2026-10-05", shifts: [{ date: "2026-10-05" }, { date: "2026-10-06" }], employmentType: "Illustrative full-time", actualPaid: "360.00" },
};
