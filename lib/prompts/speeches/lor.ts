// LOR — Leader of the Opposition's Rebuttal (§28).

import {
  commonSystemPrompt,
  priorSpeechesBlock,
  roleHeader,
  type SpeechPromptOpts,
} from "./_shared";

export function buildLorPrompt(opts: SpeechPromptOpts): {
  systemPrompt: string;
  userMessage: string;
} {
  const { systemPrompt } = commonSystemPrompt(opts.state, "LOR");
  const prior = opts.priorSpeeches ?? opts.state.speeches;
  const userMessage = [
    `## Task — write a 4-minute LOR`,
    roleHeader("LOR"),
    ``,
    `**Motion:** ${opts.state.motion}`,
    ``,
    `### Prior speeches`,
    priorSpeechesBlock(prior),
    ``,
    `### Required moves (per §28)`,
    `- **NO new arguments.** New weighing and new examples are allowed; new offensive positions are not.`,
    `- Collapse to 2–4 crystallization points. These are the ballots — name them.`,
    `- For each ballot: condense the argument from earlier in the round (point at the speech that made it), reconcile the back-and-forth on it, and weigh per §19.`,
    `- Per §28, be charitable to Gov — present their best case fairly, then defeat it. Strawmanning hurts your speaks.`,
    `- Pre-empt PMR moves where you can: "PMR will say X — that doesn't address Y, which is the real ballot."`,
    ``,
    `### Style`,
    `Crystallized, calm, decisive. This is where the round gets won — not by piling on new analysis but by framing the judge's decision cleanly.`,
    ``,
    `### Output`,
    `Output the speech text only.`,
  ].join("\n");
  return { systemPrompt, userMessage };
}
