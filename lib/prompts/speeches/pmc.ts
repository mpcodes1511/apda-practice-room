// PMC — Prime Minister's Constructive (§24).
// In a normal flow, PMC text is generated *from* the structured case. This
// builder converts the case into spoken-style PMC prose.

import {
  caseBlock,
  commonSystemPrompt,
  roleHeader,
  type SpeechPromptOpts,
} from "./_shared";

export function buildPmcPrompt(opts: SpeechPromptOpts): {
  systemPrompt: string;
  userMessage: string;
} {
  const { systemPrompt } = commonSystemPrompt(opts.state, "PMC");
  const userMessage = [
    `## Task — write a 7-minute PMC`,
    roleHeader("PMC"),
    ``,
    `**Motion:** ${opts.state.motion}`,
    `**Round type:** ${opts.state.roundType}`,
    ``,
    `### The case to deliver`,
    caseBlock(opts.state),
    ``,
    `### Required moves (per §24)`,
    `- Open with case statement, then run any required content warnings.`,
    `- State background — comprehensive enough to anticipate POCs (§3).`,
    `- State organizing structure upfront so the judge knows the architecture.`,
    `- Lead with the strongest argument first.`,
    `- Each contention: tag → claim → warrants → impact → weighing (§15).`,
    `- Sharp argumentative tags, not topic labels.`,
    `- Bake in preempts where natural; save the tight block for if needed.`,
    `- Conclude with brief weighing — preview how the judge should evaluate.`,
    ``,
    `### Style`,
    `Write in spoken voice — full sentences, debate cadence, transitions. This is what the PM would actually say. Don't write a brief or a memo. Mirror the team's tone from the few-shot.`,
    ``,
    `### Output`,
    `Output the speech text only. No headers, no commentary, no metadata.`,
  ].join("\n");
  return { systemPrompt, userMessage };
}
