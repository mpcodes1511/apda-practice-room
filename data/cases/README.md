# Case archive

Drop one Markdown file per case, with frontmatter and structured contention sections. The case retriever in `lib/case-retrieval.ts` parses the frontmatter; the few-shot pipeline in `lib/prompts/system.ts` reads the body.

## Required frontmatter

```yaml
---
slug: short-kebab-slug
motion: "Verbatim motion text"
side: government     # or: opposition
case_type: time-space   # straight-up | opp-choice | time-space | counter-cased
result: won            # won | lost | unknown
key_patterns:
  - "three-contention architecture: security/prosperity/adaptability"
  - "actor-anchored counterfactual"
---
```

## Required body sections

```markdown
# Background
[clean prose: facts the round assumes]

# Contentions

## Contention 1: [sharp argumentative tag]
**Claim:** ...
**Warrants:** ...
**Impacts:** ...
**Weighing:** ...

## Contention 2: ...

# Notable rebuttal moves
[anything from MG/PMR worth pattern-mining]

# Notable LOC arguments faced
[from opp flows when present]
```

## Loose flows

For raw shorthand or handwritten flows that aren't full speeches, drop them in `../flows/` instead — they're pattern-mining material but not full-fidelity speech examples.

## Source PDFs

Drop original PDFs in `../raw-pdfs/` and run `npm run ingest` to convert them. The script writes structured Markdown back into this folder.
