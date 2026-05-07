// MO — Member of the Opposition (§27).

import {
  commonSystemPrompt,
  priorSpeechesBlock,
  roleHeader,
  tightAndCounterContext,
  type SpeechPromptOpts,
} from "./_shared";

export function buildMoPrompt(opts: SpeechPromptOpts): {
  systemPrompt: string;
  userMessage: string;
} {
  const { systemPrompt } = commonSystemPrompt(opts.state, "MO");
  const prior = opts.priorSpeeches ?? opts.state.speeches;
  const userMessage = [
    `## Task — write an 8-minute MO`,
    roleHeader("MO"),
    ``,
    `**Motion:** ${opts.state.motion}`,
    `**Round type:** ${opts.state.roundType}`,
    tightAndCounterContext(opts.state) || "",
    ``,
    `### Prior speeches`,
    priorSpeechesBlock(prior),
    ``,
    `### Required moves (per §27)`,
    `- This is round-sense work. The flow is half-finished — your job is to rebuild Opp's offense post-MG, extend off-case that survived, and set up LOR's collapse.`,
    `- Frame any new analysis as **extensions of LO's positions**, not new offense. The PMR can answer new args; don't gift them targets. Phrase as: "On LO's first off, MG argued X; that misses our warrant about Y, which extends because…"`,
    `- Implicit weighing throughout per §19. Compare impacts, not just argue them.`,
    `- Identify where MG dropped or under-responded to LOC offense. Per §23, drops that you don't extend are gifts to PMR.`,
    `- Set up LOR. The last thing your speech does should be a 30-second roadmap of what LOR will collapse to.`,
    ``,
    `### Style`,
    `Bigger-picture than MG. Frame the round. The PM/MO is the rhetorical, framing partner.`,
    ``,
    `### Output`,
    `Output the speech text only.`,
  ]
    .filter(Boolean)
    .join("\n");
  return { systemPrompt, userMessage };
}
