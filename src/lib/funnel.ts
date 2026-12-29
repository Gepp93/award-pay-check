import { track } from "./analytics";
export const CHECK_STAGES = ["start", "job", "industry", "award", "employment", "level", "age", "pay", "hours", "allowances", "review", "loading", "result"] as const;
const ENUMS: Record<string, Record<string, readonly string[]>> = {
  check_entry_chosen: { entry: ["upload", "manual", "resume"] },
  check_step_viewed: { stage: CHECK_STAGES }, check_step_completed: { stage: CHECK_STAGES },
  payslip_read_outcome: { status: ["read", "unreadable", "failed", "cancelled"] },
  check_error: { stage: ["awards", "classifications", "calculation", "report_save"] },
  checkout_error: { stage: ["checkout", "claim", "verification", "email_link"] },
  guest_link_sent: {}, guest_claim_completed: {},
  recovery_guide_viewed: {}, recovery_pack_copied: {},
};
/** Fixed operational enums only. No free text, financial outcomes or identifiers. */
export function funnel(event: string, params: Record<string, string> = {}) {
  const rule = ENUMS[event];
  if (!rule || Object.keys(params).length !== Object.keys(rule).length || Object.entries(rule).some(([k, values]) => !values.includes(params[k]))) return;
  track(event, params);
}
/** Memory-only stage deduplication for one mounted journey. */
export function createStageTracker(emit = funnel) {
  const sent = new Set<string>();
  return (event: "check_step_viewed" | "check_step_completed", stage: string) => {
    if (!(CHECK_STAGES as readonly string[]).includes(stage)) return;
    const key = `${event}:${stage}`; if (sent.has(key)) return; sent.add(key); emit(event, { stage });
  };
}
