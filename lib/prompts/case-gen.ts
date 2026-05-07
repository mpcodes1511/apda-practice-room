// Case generator prompt builder. Returns { systemPrompt, userMessage }
// — the route handler hands these to Gemini with submit_case forced.

import { ROUND_TYPES, type RoundType, type Side } from "@/lib/round-types";
import { buildSystemPrompt } from "./system";

export type CaseGenInputs = {
  motion: string;
  side: Side;
  roundType: RoundType;
};

export function buildCaseGenPrompt(inputs: CaseGenInputs): {
  systemPrompt: string;
  userMessage: string;
  archiveCount: number;
} {
  const { systemPrompt, archiveCount } = buildSystemPrompt({
    roundType: inputs.roundType,
    side: inputs.side,
  });

  const roundCfg = ROUND_TYPES[inputs.roundType];
  const sideLabel =
    inputs.side === "gov"
      ? "Government"
      : inputs.side === "opp"
        ? "Opposition"
        : "either side (decide which Gov should defend if opp-choice)";

  const userMessage = [
    `## Task`,
    `Build a complete APDA Government case for the motion below.`,
    ``,
    `**Motion:** ${inputs.motion}`,
    `**Side:** ${sideLabel}`,
    `**Round type:** ${roundCfg.label} — ${roundCfg.description}`,
    ``,
    `### Round-type-specific instructions`,
    roundCfg.caseGenInstructions,
    ``,
    `### Required moves`,
    `- Run the pattern-extraction step first (see system prompt). Make the team patterns you identified explicit in the \`pattern_audit\` field of \`submit_case\`.`,
    `- Per §8, the contentions must be distinct, independent, and rest on distinct logical foundations.`,
    `- Per §15, every contention is a claim + multiple warrants + impact + weighing.`,
    `- Per §19, weigh using a named mechanism, not assertion.`,
    `- Per §10, run the runnability check honestly. Flag anything that's status-quo-like, tight, spec, or abusive — fix it before submitting.`,
    `- Per §24, the case statement must be sharp and debatable, and the organizing structure must be statable upfront in PMC.`,
    `- Tags must be sharp argumentative claims, not topic labels (§24).`,
    ``,
    `### Output`,
    `Call the \`submit_case\` function with the structured case. Do not produce free-form prose; the function call IS the output.`,
  ].join("\n");

  return { systemPrompt, userMessage, archiveCount };
}
