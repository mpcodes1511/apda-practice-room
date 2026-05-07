// PMR — Prime Minister's Rebuttal (§29). The hardest test in the round.

import {
  commonSystemPrompt,
  priorSpeechesBlock,
  roleHeader,
  type SpeechPromptOpts,
} from "./_shared";

export function buildPmrPrompt(opts: SpeechPromptOpts): {
  systemPrompt: string;
  userMessage: string;
} {
  const { systemPrompt } = commonSystemPrompt(opts.state, "PMR");
  const prior = opts.priorSpeeches ?? opts.state.speeches;
  const userMessage = [
    `## Task — write a 5-minute PMR`,
    roleHeader("PMR"),
    ``,
    `**Motion:** ${opts.state.motion}`,
    ``,
    `### Prior speeches`,
    priorSpeechesBlock(prior),
    ``,
    `### CRITICAL constraints (per §29 — read carefully)`,
    `- **No new arguments**, with one exception: per §31, you MAY respond to genuinely new arguments introduced in MO. When you do, label them clearly: "On the new MO argument that X, [response]." The MO dump pre-empts POOs against you.`,
    `- New weighing and new examples are allowed.`,
    `- This is **not a summary speech.** A summary-style PMR is a failure state — the brief explicitly forbids it. Don't recap what was said. Don't go through every contention. Don't restate.`,
    `- Use **ballot prioritization**: identify 2–3 ballots where Defense × Weighing favors Gov, and write the speech around those.`,
    `- For each ballot: (a) condense the argument, (b) reconcile the back-and-forth — what did MG/PMC win, what did LOC/MO concede, where is the residue, (c) impact and weigh per §19, (d) contextualize — why this ballot decides the round.`,
    `- Per §30, where appropriate, use the two-world structure: "In Gov's world, X. In Opp's world, Y. The judge prefers Gov's world because…"`,
    ``,
    `### Required round-sense moves`,
    `- Identify the ballots LOR named and engage them on their terms — don't pretend they didn't exist.`,
    `- If LOR mis-collapsed (picked the wrong ballots for Opp), call that out and re-frame.`,
    `- Per §29, prioritize Defense (refutation that survives) × Weighing (mechanism that decides).`,
    `- Where MO introduced new offense, address it and label it as new (PMR's exception per §31).`,
    ``,
    `### Style`,
    `Spoken voice, urgent but composed. The PM is the round's storyteller in PMR. Tell the judge a clean story about why Gov wins.`,
    ``,
    `### Output`,
    `Output the speech text only. No headers, no commentary.`,
  ].join("\n");
  return { systemPrompt, userMessage };
}
