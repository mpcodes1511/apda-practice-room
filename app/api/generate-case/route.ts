// POST /api/generate-case
// Body: { motion, side, roundType }
// Returns: { case, archiveCount, model }   (JSON, not streamed —
//   structured outputs aren't usefully streamed since the judge sees them
//   only when the function call lands.)

import { NextResponse } from "next/server";
import { proGenerate, geminiErrorToResponse, MODELS } from "@/lib/gemini";
import { ensureTheoryOr400 } from "@/lib/data-loader";
import { CaseZ, submitCaseFn } from "@/lib/schemas";
import { buildCaseGenPrompt } from "@/lib/prompts/case-gen";
import { ROUND_TYPE_KEYS, type RoundType, type Side } from "@/lib/round-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const themeOrError = ensureTheoryOr400();
  if (themeOrError instanceof Response) return themeOrError;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { motion, side, roundType } = (body ?? {}) as {
    motion?: string;
    side?: Side;
    roundType?: RoundType;
  };
  if (!motion || typeof motion !== "string" || motion.length < 8) {
    return NextResponse.json(
      { error: "missing_motion", message: "Motion is required." },
      { status: 400 },
    );
  }
  if (!roundType || !ROUND_TYPE_KEYS.includes(roundType)) {
    return NextResponse.json(
      { error: "invalid_round_type" },
      { status: 400 },
    );
  }
  const validSide: Side =
    side === "gov" || side === "opp" || side === "both" ? side : "gov";

  const { systemPrompt, userMessage, archiveCount } = buildCaseGenPrompt({
    motion,
    side: validSide,
    roundType,
  });

  try {
    const result = await proGenerate(userMessage, {
      systemInstruction: systemPrompt,
      tools: [{ functionDeclarations: [submitCaseFn] }],
      toolConfig: {
        functionCallingConfig: {
          mode: "ANY" as never, // SDK enum mismatch; "ANY" is the runtime value.
          allowedFunctionNames: ["submit_case"],
        },
      },
    });
    const fc = result.response.functionCalls?.()?.[0];
    if (!fc || fc.name !== "submit_case") {
      const text = result.response.text();
      return NextResponse.json(
        {
          error: "no_function_call",
          message:
            "Gemini did not call submit_case. This usually means the model returned text instead of a tool call. Try the Export-to-Claude button.",
          rawText: text,
        },
        { status: 502 },
      );
    }
    const parsed = CaseZ.safeParse(fc.args);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "schema_validation",
          message: "Function output failed Zod validation.",
          issues: parsed.error.issues,
          rawArgs: fc.args,
        },
        { status: 502 },
      );
    }
    return NextResponse.json({
      ok: true,
      case: parsed.data,
      archiveCount,
      model: MODELS.pro,
    });
  } catch (err) {
    return geminiErrorToResponse(err);
  }
}
