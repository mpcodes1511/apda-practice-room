// POST /api/generate-speech
// Body: RoundState + { role }  (server reconstructs prior speeches)
// Returns: streaming text/plain of the speech.

import {
  proGenerateStream,
  streamToReadable,
  geminiErrorToResponse,
} from "@/lib/gemini";
import { ensureTheoryOr400 } from "@/lib/data-loader";
import type { RoundState } from "@/lib/round-state";
import { buildPmcPrompt } from "@/lib/prompts/speeches/pmc";
import { buildLocPrompt } from "@/lib/prompts/speeches/loc";
import { buildMgPrompt } from "@/lib/prompts/speeches/mg";
import { buildMoPrompt } from "@/lib/prompts/speeches/mo";
import { buildLorPrompt } from "@/lib/prompts/speeches/lor";
import { buildPmrPrompt } from "@/lib/prompts/speeches/pmr";
import type { SpeechRole } from "@/lib/round-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUILDERS: Record<SpeechRole, typeof buildPmcPrompt> = {
  PMC: buildPmcPrompt,
  LOC: buildLocPrompt,
  MG: buildMgPrompt,
  MO: buildMoPrompt,
  LOR: buildLorPrompt,
  PMR: buildPmrPrompt,
};

export async function POST(req: Request) {
  const themeOrError = ensureTheoryOr400();
  if (themeOrError instanceof Response) return themeOrError;

  let body: { role?: SpeechRole; state?: RoundState };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return new Response(JSON.stringify({ error: "invalid_json" }), {
      status: 400,
    });
  }
  const { role, state } = body;
  if (!role || !BUILDERS[role]) {
    return new Response(JSON.stringify({ error: "invalid_role" }), {
      status: 400,
    });
  }
  if (!state || !state.motion || !state.roundType) {
    return new Response(JSON.stringify({ error: "invalid_state" }), {
      status: 400,
    });
  }

  const builder = BUILDERS[role];
  const { systemPrompt, userMessage } = builder({ state, role });

  try {
    const result = await proGenerateStream(userMessage, {
      systemInstruction: systemPrompt,
    });
    const stream = streamToReadable(result.stream);
    return new Response(stream, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
        "x-role": role,
      },
    });
  } catch (err) {
    return geminiErrorToResponse(err);
  }
}
