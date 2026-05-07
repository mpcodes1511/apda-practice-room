// MG — Member of Government (§26).

import {
  commonSystemPrompt,
  priorSpeechesBlock,
  roleHeader,
  tightAndCounterContext,
  type SpeechPromptOpts,
} from "./_shared";

export function buildMgPrompt(opts: SpeechPromptOpts): {
  systemPrompt: string;
  userMessage: string;
} {
  const { systemPrompt } = commonSystemPrompt(opts.state, "MG");
  const prior = opts.priorSpeeches ?? opts.state.speeches;
  const userMessage = [
    `## Task — write an 8-minute MG`,
    roleHeader("MG"),
    ``,
    `**Motion:** ${opts.state.motion}`,
    `**Round type:** ${opts.state.roundType}`,
    tightAndCounterContext(opts.state) || "",
    ``,
    `### Prior speeches`,
    priorSpeechesBlock(prior),
    ``,
    `### Required moves (per §26)`,
    `- Aggressive offense against the LOC's off-case. Don't just defend — turn where possible (§22).`,
    `- Rebuild on-case: shore up each Gov contention against LOC's attack vectors (§16). For each: identify which vector LOC attacked (premises / warrants / impacts / mitigation), respond on that vector, and reassert the impact + weighing.`,
    `- Per §23, identify any LOC drops on the flow and flag them clearly so LOR/PMR can extend.`,
    `- No case shifts. Stay on the advocacy that PMC ran. If LOC misrepresented the case, clarify by tag.`,
    `- Per §15, MG's own offense must be claim + warrant + impact + weighing.`,
    opts.state.tightCalled
      ? `- TIGHT-CALL MG (§33): meet your theory burdens explicitly. Establish that your alternative case is non-tight, link the burden to the standard, and weigh.`
      : ``,
    opts.state.counterCase
      ? `- COUNTER-CASED MG (§14): MEX check first ("${opts.state.counterCase.statement}"). If Opp's counter-case is not mutually exclusive with Gov's advocacy, that's a clean Gov win and you should collapse to it. Otherwise, demand equal fiat and engage on net benefits.`
      : ``,
    ``,
    `### Style`,
    `Analytical and detail-oriented (the LO/MG split). Clear "going to LOC's first off, then their second off, then to case…" architecture.`,
    ``,
    `### Output`,
    `Output the speech text only.`,
  ]
    .filter(Boolean)
    .join("\n");
  return { systemPrompt, userMessage };
}
