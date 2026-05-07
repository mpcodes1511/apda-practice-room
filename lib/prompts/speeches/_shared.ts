// Shared scaffolding for all six speech prompt builders.

import { buildSystemPrompt } from "../system";
import type { RoundState, Speech } from "@/lib/round-state";
import { SPEECH_TIME_MIN, targetWords, type SpeechRole } from "@/lib/round-types";

export type SpeechPromptOpts = {
  state: RoundState;
  role: SpeechRole;
  /** Optional override of the prior speeches list (for re-rolls). */
  priorSpeeches?: Speech[];
};

export function commonSystemPrompt(state: RoundState, role: SpeechRole) {
  return buildSystemPrompt({ roundType: state.roundType });
}

export function priorSpeechesBlock(speeches: Speech[]): string {
  if (speeches.length === 0) return "(No prior speeches yet.)";
  return speeches
    .map(
      (s) =>
        `### ${s.role} (${s.author === "user" ? "USER" : "AI"}, ${s.words} words)\n\n${s.text}`,
    )
    .join("\n\n---\n\n");
}

export function roleHeader(role: SpeechRole) {
  return `**Speech:** ${role}\n**Time target:** ${SPEECH_TIME_MIN[role]} minutes\n**Word target:** ~${targetWords(role)} words`;
}

export function caseBlock(state: RoundState): string {
  if (!state.govCase) return "(Gov case not yet specified.)";
  const c = state.govCase;
  const contentions = c.contentions
    .map(
      (k, i) =>
        `Contention ${i + 1}: ${k.tag}\n  Claim/warrants: ${k.warrants.join(" | ")}\n  Impact: ${k.impact}\n  Weighing: ${k.weighing}\n  Logical foundation: ${k.logical_foundation}`,
    )
    .join("\n\n");
  return [
    `Case statement: ${c.case_statement}`,
    `Background: ${c.background}`,
    `Organizing structure: ${c.organizing_structure}`,
    contentions,
  ].join("\n\n");
}

export function tightAndCounterContext(state: RoundState): string {
  const bits: string[] = [];
  if (state.tightCalled) {
    bits.push(
      "TIGHT CALL — LO called tight in the first 15s of LOC. Per §33–34: theory burdens apply. Gov bears burden of running an alternative case if LO meets the threshold; otherwise revert.",
    );
  }
  if (state.counterCase) {
    bits.push(
      `COUNTER-CASED — Opp ran a counter-case: "${state.counterCase.statement}". Per §13–14, MG must check mutual exclusivity (${state.counterCase.mexCheck}), demand equal fiat, and respond per §14.`,
    );
  }
  return bits.length ? bits.join("\n") : "";
}
