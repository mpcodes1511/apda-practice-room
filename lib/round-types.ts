// Round type configuration. Maps each APDA round flavor to the constraints
// the case generator and round simulator need to honor (per §11 of the
// knowledge base).

export type RoundType =
  | "straight-up"
  | "opp-choice"
  | "time-space"
  | "counter-cased";

export type Side = "gov" | "opp" | "both";

export const ROUND_TYPES: Record<RoundType, {
  label: string;
  description: string;
  caseGenInstructions: string;
}> = {
  "straight-up": {
    label: "Straight-up",
    description:
      "Standard run. Gov defends a single advocacy; Opp defends the status quo.",
    caseGenInstructions: [
      "Standard structure per §24.",
      "Three contentions, distinct logical foundations per §8.",
      "Run §10 runnability check (status quo, tight, spec, abuse).",
    ].join(" "),
  },
  "opp-choice": {
    label: "Opp-choice",
    description:
      "Gov offers Opp a binary choice at the top of PMC. Build the side Gov defends; flag burden ambiguities.",
    caseGenInstructions: [
      "Per §11: open the case with a clean A-or-B choice for Opp.",
      "Build the side Gov will defend in detail; sketch the alternative.",
      "Explicitly flag burden ambiguities — what Opp must do to win each side.",
      "Confirm both sides are credibly defensible (no abuse).",
    ].join(" "),
  },
  "time-space": {
    label: "Time-space",
    description:
      "Anchor the case in a specific historical moment. Don't break time-space. Often a regret framing.",
    caseGenInstructions: [
      "Per §11: anchor in the historical moment named in the motion. Do not break time-space.",
      "Treat regret framings (THR) as backward-looking — Gov defends that the historical decision was wrong; Opp defends it was right at the time.",
      "Background section should establish the actor's actual epistemic position, available alternatives, and constraints — not modern hindsight.",
      "Counterfactual analysis must be plausible to actors at that moment.",
    ].join(" "),
  },
  "counter-cased": {
    label: "Counter-cased (Opp will counter-case)",
    description:
      "Gov anticipates Opp running a counter-case rather than defending status quo. Per §13–14.",
    caseGenInstructions: [
      "Per §13–14: anticipate the most likely Opp counter-case. List 2–3 candidate counter-cases.",
      "For each: check mutual exclusivity with Gov's advocacy, equal fiat, and likely Opp ground.",
      "Build pre-emptive MG response angles: how Gov collapses the round if a specific counter-case is run.",
    ].join(" "),
  },
};

export const ROUND_TYPE_KEYS: RoundType[] = [
  "straight-up",
  "opp-choice",
  "time-space",
  "counter-cased",
];

export const SPEECH_ORDER = ["PMC", "LOC", "MG", "MO", "LOR", "PMR"] as const;
export type SpeechRole = (typeof SPEECH_ORDER)[number];

export const SPEECH_TIME_MIN: Record<SpeechRole, number> = {
  PMC: 7,
  LOC: 8,
  MG: 8,
  MO: 8,
  LOR: 4,
  PMR: 5,
};

export function targetWords(role: SpeechRole): number {
  // ~180 wpm average APDA pace
  return SPEECH_TIME_MIN[role] * 180;
}
