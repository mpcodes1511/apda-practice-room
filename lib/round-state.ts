// Shape of an in-progress / completed round. Used by /round, /practice,
// /judge, and persisted to localStorage on the client.

import type { RoundType, SpeechRole } from "./round-types";
import type { CaseStruct, RfdStruct } from "./schemas";

export type Speech = {
  role: SpeechRole;
  text: string;
  /** When the speech was generated (or, for the user role, submitted). */
  createdAt: string;
  /** Author: "ai" for generated, "user" for practice mode submissions. */
  author: "ai" | "user";
  /** Word count, rounded. */
  words: number;
};

export type RoundState = {
  id: string;
  motion: string;
  roundType: RoundType;
  /** Set if Opp called tight in the first 15s of LOC (§33). */
  tightCalled?: boolean;
  /** Set if Opp ran a counter-case (§13–14). */
  counterCase?: {
    statement: string;
    mexCheck: string;
  };
  /** PMC's case structure once generated. */
  govCase?: CaseStruct;
  speeches: Speech[];
  rfd?: RfdStruct;
  createdAt: string;
  updatedAt: string;
};

export function newRoundId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function newRoundState(motion: string, roundType: RoundType): RoundState {
  const now = new Date().toISOString();
  return {
    id: newRoundId(),
    motion,
    roundType,
    speeches: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function wordCount(text: string): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const ORDER: SpeechRole[] = ["PMC", "LOC", "MG", "MO", "LOR", "PMR"];

export function nextRole(state: RoundState): SpeechRole | null {
  for (const role of ORDER) {
    if (!state.speeches.find((s) => s.role === role)) return role;
  }
  return null;
}

export function priorSpeeches(state: RoundState, role: SpeechRole): Speech[] {
  const idx = ORDER.indexOf(role);
  if (idx < 0) return state.speeches;
  return state.speeches.filter((s) => ORDER.indexOf(s.role) < idx);
}
