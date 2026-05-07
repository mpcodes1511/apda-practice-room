/**
 * PDF → structured Markdown ingestion.
 *
 * Usage:
 *   npm run ingest                            # processes data/raw-pdfs/
 *   npx tsx scripts/pdf-to-md.ts <dir>        # custom dir
 *
 * For each PDF:
 *  - extracts text with `pdf-parse`
 *  - if filename contains "judg" → writes data/judging.md (overwrites)
 *  - else → writes data/cases/{slug}.md with stub frontmatter
 *
 * The output is a starting point, not a finished case file. Open each one
 * after ingestion, fill in the motion/side/case_type/key_patterns frontmatter,
 * and clean up the contention sections so the few-shot pipeline gets clean
 * material to learn from.
 */
import fs from "node:fs";
import path from "node:path";
// pdf-parse v2: class-based API.
import { PDFParse } from "pdf-parse";

async function pdfParse(buf: Buffer): Promise<{ text: string }> {
  const inst = new PDFParse({ data: new Uint8Array(buf) });
  try {
    const r = await inst.getText();
    const pages = (r as unknown as { pages?: { text?: string }[] }).pages;
    const text = pages
      ? pages.map((p) => p.text ?? "").join("\n")
      : ((r as unknown as { text?: string }).text ?? "");
    return { text };
  } finally {
    await inst.destroy();
  }
}

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");
const CASES = path.join(DATA, "cases");
const FLOWS = path.join(DATA, "flows");
const JUDGING = path.join(DATA, "judging.md");

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/\.pdf$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Heuristic: does this look like raw flow shorthand vs. a clean case writeup? */
function looksLikeFlow(text: string, filename: string): boolean {
  const lower = filename.toLowerCase();
  if (lower.includes("flow")) return true;
  // Many short lines + lots of single-letter abbreviations → shorthand
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length < 10) return false;
  const shortLines = lines.filter((l) => l.length < 40).length;
  return shortLines / lines.length > 0.6;
}

function tidy(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/ /g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function caseTemplate(slug: string, body: string): string {
  return `---
slug: ${slug}
motion: "TODO: paste verbatim motion text"
side: "TODO: government | opposition"
case_type: "TODO: straight-up | opp-choice | time-space | counter-cased"
result: unknown
key_patterns:
  - "TODO: characteristic move 1"
  - "TODO: characteristic move 2"
ingested_at: ${new Date().toISOString().slice(0, 10)}
needs_review: true
---

> Auto-extracted from PDF. Review and clean up before relying on this as
> few-shot material. Move sections into the canonical structure below.

# Background
TODO: facts the round assumes; comprehensive enough to anticipate POCs.

# Contentions

## Contention 1: TODO: sharp argumentative tag
**Claim:** TODO
**Warrants:** TODO
**Impacts:** TODO
**Weighing:** TODO

# Notable rebuttal moves
TODO

# Notable LOC arguments faced
TODO

---

## Raw extracted text

\`\`\`
${body}
\`\`\`
`;
}

function flowTemplate(slug: string, body: string): string {
  return `---
slug: ${slug}
kind: flow
ingested_at: ${new Date().toISOString().slice(0, 10)}
needs_review: true
---

> Raw flow shorthand. Pattern-mining material — not full-fidelity speech text.

\`\`\`
${body}
\`\`\`
`;
}

async function processPdf(pdfPath: string) {
  const filename = path.basename(pdfPath);
  const buf = fs.readFileSync(pdfPath);
  const parsed = await pdfParse(buf);
  const text = tidy(parsed.text);

  if (/judg/i.test(filename)) {
    fs.writeFileSync(
      JUDGING,
      `# Judging APDA — ingested from ${filename}\n\n` +
        `> Auto-extracted; clean up if needed.\n\n${text}\n`,
    );
    console.log(`  → data/judging.md (${text.length} chars)`);
    return;
  }

  const slug = slugify(filename);
  if (looksLikeFlow(text, filename)) {
    fs.mkdirSync(FLOWS, { recursive: true });
    const out = path.join(FLOWS, `${slug}.md`);
    fs.writeFileSync(out, flowTemplate(slug, text));
    console.log(`  → data/flows/${slug}.md`);
  } else {
    fs.mkdirSync(CASES, { recursive: true });
    const out = path.join(CASES, `${slug}.md`);
    fs.writeFileSync(out, caseTemplate(slug, text));
    console.log(`  → data/cases/${slug}.md`);
  }
}

async function main() {
  const dir = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(DATA, "raw-pdfs");

  if (!fs.existsSync(dir)) {
    console.error(`Directory not found: ${dir}`);
    process.exit(1);
  }

  const pdfs = fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith(".pdf"))
    .map((f) => path.join(dir, f));

  if (pdfs.length === 0) {
    console.log(`No PDFs in ${dir}.`);
    return;
  }

  console.log(`Ingesting ${pdfs.length} PDF(s) from ${dir}\n`);
  for (const pdf of pdfs) {
    console.log(path.basename(pdf));
    try {
      await processPdf(pdf);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  ! failed: ${msg}`);
    }
  }
  console.log(`\nDone. Review the output and fill in TODO frontmatter.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
