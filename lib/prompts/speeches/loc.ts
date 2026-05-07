// LOC — Leader of the Opposition's Constructive (§25). Three-part structure.

import {
  commonSystemPrompt,
  priorSpeechesBlock,
  roleHeader,
  tightAndCounterContext,
  type SpeechPromptOpts,
} from "./_shared";

export function buildLocPrompt(opts: SpeechPromptOpts): {
  systemPrompt: string;
  userMessage: string;
} {
  const { systemPrompt } = commonSystemPrompt(opts.state, "LOC");
  const prior = opts.priorSpeeches ?? opts.state.speeches;
  const userMessage = [
    `## Task — write an 8-minute LOC`,
    roleHeader("LOC"),
    ``,
    `**Motion:** ${opts.state.motion}`,
    `**Round type:** ${opts.state.roundType}`,
    tightAndCounterContext(opts.state) || "",
    ``,
    `### Prior speeches`,
    priorSpeechesBlock(prior),
    ``,
    `### Required moves (per §25)`,
    `- Decide whether to call tight in the first 15s. Per §33's decision tree, only call tight if the case genuinely meets the threshold (status-quo, severe spec, theoretically abusive). If you call tight, switch to the tight-call structure (§33 advanced).`,
    `- Otherwise, three-part structure with explicit time markers:`,
    `  1. **Opp Philosophy (≤1 min):** what the world looks like under Opp; Opp's burden.`,
    `  2. **Off-case (3–5 min):** proactive Opp offense — disadvantages, counter-cases (if running one), independent reasons Opp wins. Per §17, generate via the six argument-generation questions.`,
    `  3. **On-case (3–5 min):** refute the Gov contentions by tag, attacking at multiple vectors per §16 — premises, warrants, impacts, mitigation.`,
    `- Per §15, your own arguments must have claim + warrant + impact + weighing.`,
    `- Per §22, deploy impact turns where they cleanly two-way win.`,
    `- Don't accidentally drop a contention. If a contention is conceded for strategy, name it explicitly so MO/LOR can build on the framing.`,
    ``,
    `### Style`,
    `Spoken voice. Tight transitions between off-case and on-case ("Now, on case…"). Match the analytical density and tag style of the team's archive.`,
    ``,
    `### Output`,
    `Output the speech text only.`,
  ]
    .filter(Boolean)
    .join("\n");
  return { systemPrompt, userMessage };
}
