// Smoke test endpoint — proves at least one Gemini key works.
// GET /api/test → returns { ok, model, text, pool }.

import { NextResponse } from "next/server";
import {
  proGenerate,
  geminiErrorToResponse,
  configuredKeyCount,
  MODELS,
} from "@/lib/gemini";
import { poolStatus } from "@/lib/key-pool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (configuredKeyCount() === 0) {
    return NextResponse.json(
      {
        ok: false,
        error: "no_keys",
        message:
          "No Gemini API keys configured. Set GEMINI_API_KEY (single) or GEMINI_API_KEYS (comma-separated) in .env.local and restart the dev server.",
      },
      { status: 500 },
    );
  }
  try {
    const result = await proGenerate(
      "Reply with the single word: WIRED. Nothing else.",
    );
    const text = result.response.text();
    return NextResponse.json({
      ok: true,
      model: MODELS.pro,
      keys: configuredKeyCount(),
      text,
      pool: poolStatus(),
    });
  } catch (err) {
    return geminiErrorToResponse(err);
  }
}
