// Assembles the full system prompt. Loads theory + few-shot from disk
// and stitches in the pattern-extraction directive.

import { loadTrainingData, type CaseRecord } from "@/lib/data-loader";
import { selectFewShot, formatFewShot } from "@/lib/case-retrieval";
import { PATTERN_EXTRACTION_DIRECTIVE } from "./pattern-extraction";
import type { RoundType } from "@/lib/round-types";

export type SystemPromptOpts = {
  roundType?: RoundType;
  side?: "gov" | "opp" | "both";
  budgetTokens?: number;
};

export function buildSystemPrompt(opts: SystemPromptOpts = {}): {
  systemPrompt: string;
  archive: CaseRecord[];
  archiveCount: number;
  truncated: boolean;
} {
  const { theory, archive } = loadTrainingData();
  const pick = selectFewShot(archive, {
    roundType: opts.roundType,
    side: opts.side,
    budgetTokens: opts.budgetTokens,
  });

  const sections = [
    `# Role`,
    `You are an expert APDA debater generating output in the analytical voice of the team whose archive appears below. Output must be grounded in the team's APDA knowledge base (also below) and mirror the patterns in the team's case archive. Generic APDA output is a failure state.`,
    ``,
    `Use APDA terminology only — PMC, LOC, MG, MO, LOR, PMR, POI, POO, POC, tight call, counter-case, off-case, on-case, weighing mechanism. When invoking a rule from the knowledge base, cite the section number ("per §16, attack at multiple vectors") rather than paraphrasing.`,
    ``,
    `# APDA knowledge base`,
    theory ?? "(theory file missing — output will be unreliable)",
    ``,
    `# Team archive — example cases and flows`,
    formatFewShot(pick),
    ``,
    PATTERN_EXTRACTION_DIRECTIVE,
  ];

  return {
    systemPrompt: sections.join("\n"),
    archive: pick.records,
    archiveCount: pick.records.length,
    truncated: pick.truncated,
  };
}
