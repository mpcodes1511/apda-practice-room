// Few-shot picker. V1: include all archive entries up to a token budget.
// Phase 6 (deferred): semantic retrieval via text-embedding-004.

import type { CaseRecord } from "./data-loader";

const APPROX_CHARS_PER_TOKEN = 4;
const DEFAULT_BUDGET_TOKENS = 50_000;

export type FewShotPick = {
  records: CaseRecord[];
  totalChars: number;
  approxTokens: number;
  truncated: boolean;
};

/**
 * Select cases for the few-shot. Prioritizes:
 *   1. records matching the requested round type
 *   2. records flagged as cases (full writeups) over flows (shorthand)
 *   3. records that don't have needs_review set
 */
export function selectFewShot(
  archive: CaseRecord[],
  opts?: {
    roundType?: string;
    side?: string;
    budgetTokens?: number;
  },
): FewShotPick {
  const budget = (opts?.budgetTokens ?? DEFAULT_BUDGET_TOKENS) *
    APPROX_CHARS_PER_TOKEN;

  const score = (r: CaseRecord) => {
    let s = 0;
    if (opts?.roundType && r.caseType === opts.roundType) s += 100;
    if (opts?.side && r.side === opts.side) s += 30;
    if (r.kind === "case") s += 20;
    if (!r.needsReview) s += 10;
    if (r.motion) s += 5;
    return s;
  };

  const sorted = [...archive].sort((a, b) => score(b) - score(a));
  const picks: CaseRecord[] = [];
  let chars = 0;
  let truncated = false;
  for (const r of sorted) {
    const cost = r.body.length + 200;
    if (chars + cost > budget) {
      truncated = true;
      break;
    }
    picks.push(r);
    chars += cost;
  }
  return {
    records: picks,
    totalChars: chars,
    approxTokens: Math.round(chars / APPROX_CHARS_PER_TOKEN),
    truncated,
  };
}

export function formatFewShot(pick: FewShotPick): string {
  if (pick.records.length === 0) {
    return "(No archive entries available — generation will be generic APDA, not in the team's voice. Drop case writeups into data/cases/.)";
  }
  return pick.records
    .map((r, i) => {
      const head = [
        `### Example ${i + 1}: ${r.slug} (${r.kind})`,
        r.motion ? `Motion: ${r.motion}` : null,
        r.side ? `Side: ${r.side}` : null,
        r.caseType ? `Round type: ${r.caseType}` : null,
        r.keyPatterns?.length
          ? `Patterns: ${r.keyPatterns.join("; ")}`
          : null,
      ]
        .filter(Boolean)
        .join(" | ");
      return `${head}\n\n${r.body.trim()}`;
    })
    .join("\n\n---\n\n");
}
