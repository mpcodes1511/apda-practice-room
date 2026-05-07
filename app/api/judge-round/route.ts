// POST /api/judge-round
// Body: RoundState
// Returns: { rfd } JSON.

import { NextResponse } from "next/server";
import { proGenerate, geminiErrorToResponse } from "@/lib/gemini";
import { ensureTheoryOr400 } from "@/lib/data-loader";
import { RfdZ, submitRfdFn } from "@/lib/schemas";
import { buildJudgePrompt } from "@/lib/prompts/judge";
import type { RoundState } from "@/lib/round-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const themeOrError = ensureTheoryOr400();
  if (themeOrError instanceof Response) return themeOrError;

  let state: RoundState;
  try {
    state = (await req.json()) as RoundState;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!state || !state.motion || !state.speeches || state.speeches.length < 6) {
    return NextResponse.json(
      {
        error: "incomplete_round",
        message: "Need a six-speech round to judge.",
      },
      { status: 400 },
    );
  }

  const { systemPrompt, userMessage } = buildJudgePrompt(state);

  try {
    const result = await proGenerate(userMessage, {
      systemInstruction: systemPrompt,
      tools: [{ functionDeclarations: [submitRfdFn] }],
      toolConfig: {
        functionCallingConfig: {
          mode: "ANY" as never,
          allowedFunctionNames: ["submit_rfd"],
        },
      },
    });
    const fc = result.response.functionCalls?.()?.[0];
    if (!fc || fc.name !== "submit_rfd") {
      return NextResponse.json(
        {
          error: "no_function_call",
          rawText: result.response.text(),
        },
        { status: 502 },
      );
    }
    const parsed = RfdZ.safeParse(fc.args);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "schema_validation",
          issues: parsed.error.issues,
          rawArgs: fc.args,
        },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true, rfd: parsed.data });
  } catch (err) {
    return geminiErrorToResponse(err);
  }
}
