# APDA Practice Room

A training environment for parliamentary debate. Generates cases, runs full
six-speech rounds, lets a debater take any role and pressure-test their
analysis, and returns a reasoned decision — calibrated to a specific team's
analytical voice via the materials in `/data/`.

## Setup

```bash
cd apda-sim
npm install
cp .env.example .env.local      # then add your Gemini key(s)
npm run dev
```

Open <http://localhost:3000>. The home page links to four flows: build a case,
run a round, practice, judge.

### Verify the wiring

```bash
curl http://localhost:3000/api/test
```

Expected: `{ "ok": true, "model": "gemini-2.5-flash", "keys": 1, "text": "WIRED", "pool": [...] }`. The `pool` array shows per-key request counts and any active cooldowns.

## Gemini keys — single or pooled

Free-tier Gemini has per-minute and per-day request limits per key. Three
or four keys is enough headroom for a busy team practice; one key is fine
for solo work.

**Single key** (simplest):

```env
GEMINI_API_KEY=AIza...
```

**Multiple keys** (recommended for team use):

```env
GEMINI_API_KEYS=AIza...,AIza...,AIza...
```

The simulator round-robins across configured keys. When one returns 429, it
parses the suggested retry delay and cools that key down — the others keep
working. Each Google account can mint a free key at
<https://aistudio.google.com/app/apikey>; pool keys from teammates' personal
accounts to extend free-tier capacity.

To upgrade to Pro (higher quality, ~3× slower, requires billing on the AI
Studio project):

```env
GEMINI_PRO_MODEL=gemini-2.5-pro
```

## Training data

The simulator's quality scales with what's in `/data/`:

- `data/apda-theory.md` — the team's APDA knowledge base. Already loaded.
  Section numbers (`§1`, `§24`, …) cited throughout the prompts refer to
  headings in this file.
- `data/cases/*.md` — structured case writeups. One file per archived case;
  see `data/cases/README.md` for the required frontmatter.
- `data/flows/*.md` — raw shorthand flows. Pattern-mining material, not
  full-fidelity speech examples.
- `data/raw-pdfs/*.pdf` — original PDFs for ingestion. Run `npm run ingest`
  to convert them.
- `data/judging.md` — optional judge-training material. Used by the RFD
  prompt.

Until the case archive is curated and the TODO frontmatter is filled in,
output will be high-fidelity APDA but generic — not yet *the team's* voice.

## Hybrid Claude export

Every Generate button has an **Export to Claude** sibling. It bundles the
full APDA theory, the team's case archive (curated few-shot), the
pattern-extraction directive, and the specific task into a single
self-contained prompt copied to your clipboard.

Paste it anywhere — a fresh Claude.ai chat, a Claude Project's custom
instructions, the Anthropic API. No prior setup required on Claude's side.
The prompt has explicit `<system>` and `<user>` markers so a Project can
split them cleanly.

This is the simulator's quality fallback. Default flow uses Gemini's free
tier; the export is the on-demand handoff to Claude when output quality
matters most — PMR collapse, tight-call resolution, advanced weighing.

## Deploy on Vercel

```bash
vercel
```

In the Vercel dashboard, set `GEMINI_API_KEY` (or `GEMINI_API_KEYS`) under
Settings → Environment Variables. Re-deploy.

## Development notes

- APDA terminology only. PMC, LOC, MG, MO, LOR, PMR, POI, POO, POC, tight
  call, counter-case, off-case, on-case.
- Every prompt cites section numbers in the knowledge base.
- A full round is six API calls. Practice is up to five. Judge is one.
- Dev log lives at `notes/dev-log.md` — append observations about Gemini
  failures and Gemini-vs-Claude differences.
