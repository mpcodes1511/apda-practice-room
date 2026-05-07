// POST /api/build-prompt
//
// Returns the FULL prompt the simulator would send to Gemini, packaged
// for paste into any Claude conversation. This is fully self-contained:
// it bundles the APDA knowledge base, the team's case archive (selected
// few-shot), the pattern-extraction directive, and the specific task.
//
// No prior setup is required on the Claude side. The user can paste the
// output into:
//   - claude.ai chat (one message — Claude reads the system framing
//     from the <system> block and acts accordingly)
//   - a Claude.ai Project (split: system instruction goes into Project
//     custom instructions, user message into the chat)
//   - Claude Code (paste as the first prompt)
//   - Anthropic API directly (parse the system/user split)
//
// Body:
//   { task: "case-gen" | "speech" | "judge", motion?, side?, roundType?,
//     role?, state? }

import { NextResponse } from "next/server";
import { ensureTheoryOr400 } from "@/lib/data-loader";
import { buildCaseGenPrompt } from "@/lib/prompts/case-gen";
import { buildJudgePrompt } from "@/lib/prompts/judge";
import { buildPmcPrompt } from "@/lib/prompts/speeches/pmc";
import { buildLocPrompt } from "@/lib/prompts/speeches/loc";
import { buildMgPrompt } from "@/lib/prompts/speeches/mg";
import { buildMoPrompt } from "@/lib/prompts/speeches/mo";
import { buildLorPrompt } from "@/lib/prompts/speeches/lor";
import { buildPmrPrompt } from "@/lib/prompts/speeches/pmr";
import type { RoundState } from "@/lib/round-state";
import type { RoundType, Side, SpeechRole } from "@/lib/round-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SPEECH_BUILDERS: Record<SpeechRole, typeof buildPmcPrompt> = {
  PMC: buildPmcPrompt,
  LOC: buildLocPrompt,
  MG: buildMgPrompt,
  MO: buildMoPrompt,
  LOR: buildLorPrompt,
  PMR: buildPmrPrompt,
};

const PREAMBLE = `<!--
APDA Round Simulator — exported prompt
========================================
This prompt is fully self-contained. It bundles the APDA knowledge base,
the team's case archive (curated few-shot), the pattern-extraction
directive, and the specific task. No prior context is required on
Claude's side.

How to use it:
  • Paste the whole thing into a fresh Claude.ai chat — one message.
  • Or paste the system instruction into a Claude Project's custom
    instructions, and just the user message into the chat.
  • Or pipe it through the Anthropic API; the system/user split is
    marked with the headers below.

The simulator's default flow uses Gemini's free tier. This export is
the on-demand handoff to Claude when output quality matters most —
PMR collapse, tight-call resolution, advanced weighing.
-->

`;

export async function POST(req: Request) {
  const themeOrError = ensureTheoryOr400();
  if (themeOrError instanceof Response) return themeOrError;

  let body: {
    task?: "case-gen" | "speech" | "judge";
    motion?: string;
    side?: Side;
    roundType?: RoundType;
    role?: SpeechRole;
    state?: RoundState;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  let systemPrompt = "";
  let userMessage = "";
  let taskLabel = "";

  try {
    if (body.task === "case-gen") {
      if (!body.motion || !body.roundType) {
        return NextResponse.json({ error: "missing_fields" }, { status: 400 });
      }
      const out = buildCaseGenPrompt({
        motion: body.motion,
        side: body.side ?? "gov",
        roundType: body.roundType,
      });
      systemPrompt = out.systemPrompt;
      userMessage = out.userMessage;
      taskLabel = `Case generation — ${body.roundType}`;
    } else if (body.task === "speech") {
      if (!body.role || !body.state) {
        return NextResponse.json({ error: "missing_fields" }, { status: 400 });
      }
      const builder = SPEECH_BUILDERS[body.role];
      const out = builder({ state: body.state, role: body.role });
      systemPrompt = out.systemPrompt;
      userMessage = out.userMessage;
      taskLabel = `${body.role} for "${body.state.motion.slice(0, 60)}"`;
    } else if (body.task === "judge") {
      if (!body.state) {
        return NextResponse.json({ error: "missing_fields" }, { status: 400 });
      }
      const out = buildJudgePrompt(body.state);
      systemPrompt = out.systemPrompt;
      userMessage = out.userMessage;
      taskLabel = `Judging round on "${body.state.motion.slice(0, 60)}"`;
    } else {
      return NextResponse.json({ error: "invalid_task" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: "build_failed", message: String(err) },
      { status: 500 },
    );
  }

  const fullPrompt = [
    PREAMBLE,
    `# Task — ${taskLabel}`,
    ``,
    `<system>`,
    systemPrompt,
    `</system>`,
    ``,
    `<user>`,
    userMessage,
    `</user>`,
    ``,
    `<!-- End of exported prompt. Approximate length: ${(systemPrompt.length + userMessage.length).toLocaleString()} chars. -->`,
  ].join("\n");

  return new Response(fullPrompt, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-task": body.task ?? "",
      "x-prompt-chars": String(systemPrompt.length + userMessage.length),
    },
  });
}
