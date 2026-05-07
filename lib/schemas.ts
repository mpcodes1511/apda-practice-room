// Zod schemas + Gemini function declarations for structured outputs.
// The Gemini SDK uses its own SchemaType enum rather than JSON Schema.

import { FunctionDeclaration, SchemaType } from "@google/generative-ai";
import { z } from "zod";

// ---------- Case ----------

export const ContentionZ = z.object({
  tag: z.string().min(3),
  warrants: z.array(z.string()).min(1),
  impact: z.string().min(3),
  weighing: z.string().min(3),
  preempts: z.array(z.string()).optional().default([]),
  logical_foundation: z.string().min(3),
});

export const CaseZ = z.object({
  case_statement: z.string().min(3),
  content_warnings: z.array(z.string()).optional().default([]),
  background: z.string().min(3),
  organizing_structure: z.string().min(3),
  contentions: z.array(ContentionZ).min(2).max(4),
  runnability_check: z.object({
    status_quo: z.boolean(),
    tight_risk: z.string(),
    spec_risk: z.string(),
    abuse_risk: z.string(),
    notes: z.string().optional().default(""),
  }),
  tight_block: z
    .array(z.object({ argument: z.string(), response: z.string() }))
    .optional()
    .default([]),
  pattern_audit: z
    .object({
      mirrored_patterns: z.array(z.string()).optional().default([]),
      divergences: z.array(z.string()).optional().default([]),
    })
    .optional(),
});

export type CaseStruct = z.infer<typeof CaseZ>;

export const submitCaseFn: FunctionDeclaration = {
  name: "submit_case",
  description:
    "Submit a structured APDA case grounded in §8 three-contention architecture and §10 runnability.",
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      case_statement: {
        type: SchemaType.STRING,
        description:
          "Per §7: sharp, debatable, not status quo, not tight, not spec.",
      },
      content_warnings: {
        type: SchemaType.ARRAY,
        items: { type: SchemaType.STRING },
      },
      background: {
        type: SchemaType.STRING,
        description:
          "Facts the round assumes; comprehensive enough to anticipate POCs (§3).",
      },
      organizing_structure: {
        type: SchemaType.STRING,
        description: "Per §24: stated upfront in PMC.",
      },
      contentions: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            tag: {
              type: SchemaType.STRING,
              description:
                "Sharp argumentative claim (§24), not a topic label.",
            },
            warrants: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
              description: "Multiple warrants for redundancy per §8.",
            },
            impact: { type: SchemaType.STRING },
            weighing: {
              type: SchemaType.STRING,
              description: "Per §19 mechanisms.",
            },
            preempts: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
            },
            logical_foundation: {
              type: SchemaType.STRING,
              description: "Distinct from other contentions per §8.",
            },
          },
          required: [
            "tag",
            "warrants",
            "impact",
            "weighing",
            "logical_foundation",
          ],
        },
      },
      runnability_check: {
        type: SchemaType.OBJECT,
        properties: {
          status_quo: { type: SchemaType.BOOLEAN },
          tight_risk: { type: SchemaType.STRING },
          spec_risk: { type: SchemaType.STRING },
          abuse_risk: { type: SchemaType.STRING },
          notes: { type: SchemaType.STRING },
        },
        required: ["status_quo", "tight_risk", "spec_risk", "abuse_risk"],
      },
      tight_block: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            argument: { type: SchemaType.STRING },
            response: { type: SchemaType.STRING },
          },
          required: ["argument", "response"],
        },
        description: "Pre-written counter-arguments to expected tight calls.",
      },
      pattern_audit: {
        type: SchemaType.OBJECT,
        properties: {
          mirrored_patterns: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
            description:
              "List the team-archive patterns this case deliberately mirrors.",
          },
          divergences: {
            type: SchemaType.ARRAY,
            items: { type: SchemaType.STRING },
            description:
              "Where this case had to diverge from team patterns and why.",
          },
        },
      },
    },
    required: [
      "case_statement",
      "background",
      "organizing_structure",
      "contentions",
      "runnability_check",
    ],
  },
};

// ---------- RFD ----------

export const RfdZ = z.object({
  winner: z.enum(["government", "opposition"]),
  decisive_clashes: z
    .array(
      z.object({
        clash_summary: z.string(),
        who_won: z.enum(["government", "opposition"]),
        reasoning: z.string(),
        weighing_mechanism: z.string(),
      }),
    )
    .min(1),
  speaker_evaluations: z
    .array(
      z.object({
        role: z.enum(["PMC", "LOC", "MG", "MO", "LOR", "PMR"]),
        speaks: z.number().min(20).max(30),
        rank: z.number().int().min(1).max(4),
        top_strength: z.string(),
        top_improvement: z.string(),
        checklist_failures: z.array(z.string()).optional().default([]),
      }),
    )
    .length(6),
  pmr_collapse_quality: z.string(),
  tight_call_resolution: z.string().optional().default(""),
  overall_summary: z.string(),
});

export type RfdStruct = z.infer<typeof RfdZ>;

export const submitRfdFn: FunctionDeclaration = {
  name: "submit_rfd",
  description:
    "Submit a reasoned decision (RFD) for an APDA round. Cite arguments by tag.",
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      winner: {
        type: SchemaType.STRING,
        format: "enum",
        enum: ["government", "opposition"],
      },
      decisive_clashes: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            clash_summary: { type: SchemaType.STRING },
            who_won: {
              type: SchemaType.STRING,
              format: "enum",
              enum: ["government", "opposition"],
            },
            reasoning: {
              type: SchemaType.STRING,
              description: "Cite specific arguments by tag.",
            },
            weighing_mechanism: {
              type: SchemaType.STRING,
              description: "Per §19.",
            },
          },
          required: [
            "clash_summary",
            "who_won",
            "reasoning",
            "weighing_mechanism",
          ],
        },
      },
      speaker_evaluations: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            role: {
              type: SchemaType.STRING,
              format: "enum",
              enum: ["PMC", "LOC", "MG", "MO", "LOR", "PMR"],
            },
            speaks: {
              type: SchemaType.NUMBER,
              description:
                "Per §4 scale, half-point increments. 27+ excellent, 26 good varsity, 25 average, 23 seriously flawed.",
            },
            rank: { type: SchemaType.INTEGER },
            top_strength: { type: SchemaType.STRING },
            top_improvement: { type: SchemaType.STRING },
            checklist_failures: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
            },
          },
          required: [
            "role",
            "speaks",
            "rank",
            "top_strength",
            "top_improvement",
          ],
        },
      },
      pmr_collapse_quality: {
        type: SchemaType.STRING,
        description:
          "Did PMR collapse to ballots and weigh, or summarize? Cite §29.",
      },
      tight_call_resolution: {
        type: SchemaType.STRING,
        description: "If tight-called, how it resolves per §33.",
      },
      overall_summary: {
        type: SchemaType.STRING,
      },
    },
    required: [
      "winner",
      "decisive_clashes",
      "speaker_evaluations",
      "pmr_collapse_quality",
      "overall_summary",
    ],
  },
};
