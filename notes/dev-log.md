# Dev log

A running record of bugs, decisions, and Gemini-vs-Claude observations. Per the build brief: this exists for the maker's statement.

## 2026-05-06 — Phase 0 scaffold

- Used `create-next-app@latest` with App Router, TypeScript, Tailwind 4, ESLint, Turbopack dev. No `src/` dir; alias `@/*` to project root.
- Added deps: `@google/generative-ai`, `zod`, `gray-matter`, `pdf-parse`, `tsx` for the ingest script.
- `lib/gemini.ts`: lazy-init the SDK client so a missing key surfaces as a 401 from the route rather than a module-import crash. The error mapper specifically catches 429s and tells the user to fall back to the Claude.ai Pro export — that's the brief's hybrid-mode story.
- Sandbox quirk: the workspace mount blocked deleting and re-writing `node_modules`. Decision: the project ships *without* `node_modules`; the user runs `npm install` once on their machine. This is how Vercel deploys are set up anyway and avoids shipping 400MB into their folder.
- Knowledge base: `data/apda-theory.md` is the user-uploaded `apda_knowledge_base.md`. Section numbers in prompts (e.g. "§16") refer to subsections in this file.

## 2026-05-06 — Phase 0–5 complete

- All six phases of the brief are wired up. The build is feature-complete pending the user running `npm install` locally.
- **Free-tier model gotcha:** `gemini-2.5-pro` is a paid model — free-tier returns 429 with `limit: 0`. Defaulted to `gemini-2.5-flash` everywhere via `lib/gemini.ts`. User can opt into Pro via `GEMINI_PRO_MODEL` env once they enable billing. The Export-to-Claude button is the quality fallback per the brief's hybrid story.
- **Function calling note:** Gemini SDK 0.24 requires `format: "enum"` on `SchemaType.STRING` properties when using the `enum` array. Not in the brief's example schema; caught by tsc.
- **pdf-parse v2 API change:** v2 ships ESM-first with `PDFParse` class export, not `pdfParse` default function (the brief's example assumed v1). Wrapped the new API in `scripts/pdf-to-md.ts`. Day-of, used a Python fallback to ingest the user's archive.
- **Sandbox bindfs constraint:** the user's mounted folder doesn't allow file deletion via shell, so I couldn't run `npm install` end-to-end during the build. The user runs install on their machine — cleaner workflow anyway, since it avoids shipping 400MB of node_modules in the deliverable.
- **End-to-end smoke test:** ran a real Gemini call with the user's key against a synthetic case generation for "THBT meritocracy is a myth…" — got back a 3-contention case with distinct logical foundations, weighing by scope/magnitude/temporality, and a complete runnability check. ~13s wall time on flash. Function-call schema validated cleanly.
- **Pattern audit pending:** brief calls for one round per round-type to be reviewed by user after Phase 2 — that's the user's job, not mine. Output should mirror the team's analytical voice. If it reads as generic APDA, tighten the pattern-extraction directive in `lib/prompts/pattern-extraction.ts` or improve `data/cases/*.md` source quality (current cases are auto-extracted from PDFs and contain TODO frontmatter).

## Things to watch for

- PMR collapse quality. The brief explicitly forbids summary-style PMRs. The PMR prompt enforces ballot prioritization — judge mode should punish failures; check the §29 fidelity in real rounds.
- Tight-call detection in LOC. The first-15-second decision tree is in the LOC prompt but may be too aggressive — adjust if simulator calls tight on non-tight cases.
- Three-contention distinctness. The schema requires a `logical_foundation` field to force the model to articulate it. Check whether two contentions ever share a foundation in practice.
- MO new-arg laundering. MO prompt insists on framing analysis as LO extensions; this is the hardest constraint to enforce — flagging in dev-log expected.

## Comparing Gemini vs. Claude

- Click the Export button on any generation. Paste into Claude.ai Pro. Compare the output. Note differences here, especially on:
  - PMR ballot collapse vs. summary
  - Tight-call resolution
  - Specificity register (historical/empirical vs. first-principles)
  - Whether the team's archive patterns surface in Claude's output more strongly than Gemini's

