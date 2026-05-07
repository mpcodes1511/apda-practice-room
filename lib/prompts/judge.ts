// Judge prompt builder. Hands the judge the full round + theory + judging
// guide, demands an RFD via submit_rfd.

import { loadTrainingData } from "@/lib/data-loader";
import { selectFewShot, formatFewShot } from "@/lib/case-retrieval";
import type { RoundState } from "@/lib/round-state";

export function buildJudgePrompt(state: RoundState): {
  systemPrompt: string;
  userMessage: string;
} {
  const { theory, judging, archive } = loadTrainingData();
  const pick = selectFewShot(archive, {
    roundType: state.roundType,
    budgetTokens: 30_000,
  });

  const systemPrompt = [
    `# Role`,
    `You are an experienced APDA judge writing a reasoned decision (RFD) on the round below. You evaluate using the team's archive as a benchmark for what good APDA looks like.`,
    ``,
    `# APDA knowledge base`,
    theory ?? "(missing)",
    ``,
    judging
      ? `# Judging guide\n${judging}`
      : `# Judging guide\n(No data/judging.md present — fall back to the knowledge base.)`,
    ``,
    `# Team archive (benchmark)`,
    formatFewShot(pick),
    ``,
    `# Judging rubric`,
    `- Punish summary-style PMRs (§29). Reward extension over restatement (§23). Reward weighing over assertion (§19). Reward charitable engagement in LOR (§28).`,
    `- Cite specific arguments by tag in your reasoning. "Gov's first contention on X" is acceptable; "Gov's argument" is not.`,
    `- Apply the §4 speaks scale strictly. 27+ is rare and should reflect a notably strong performance. 26 = good varsity. 25 = average. 23 = seriously flawed. Half-point increments.`,
    `- Identify decisive clashes — usually 2–3 — and explain who wins each and why, naming the §19 weighing mechanism.`,
    `- For each speaker, name the top strength and the top improvement. Cite §-numbers where useful.`,
    `- If tight was called, resolve per §33–34's burden structure.`,
    ``,
    `# Output`,
    `Call \`submit_rfd\` with your structured decision. Do not output prose outside the function call.`,
  ].join("\n");

  const userMessage = [
    `## Round`,
    `**Motion:** ${state.motion}`,
    `**Round type:** ${state.roundType}`,
    state.tightCalled ? `**Tight called:** yes` : ``,
    state.counterCase ? `**Counter-case:** ${state.counterCase.statement}` : ``,
    ``,
    `## Speeches`,
    state.speeches
      .map(
        (s) =>
          `### ${s.role} (${s.author === "user" ? "USER" : "AI"}, ${s.words} words)\n\n${s.text}`,
      )
      .join("\n\n---\n\n"),
    ``,
    `Now call submit_rfd.`,
  ]
    .filter(Boolean)
    .join("\n");

  return { systemPrompt, userMessage };
}
