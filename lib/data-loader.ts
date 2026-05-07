// Loads the team's training data from /data/ at module init.
// Server-only — uses fs. Cached for the life of the process.

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DATA_DIR = path.resolve(process.cwd(), "data");
const THEORY_PATH = path.join(DATA_DIR, "apda-theory.md");
const JUDGING_PATH = path.join(DATA_DIR, "judging.md");
const CASES_DIR = path.join(DATA_DIR, "cases");
const FLOWS_DIR = path.join(DATA_DIR, "flows");

export type CaseRecord = {
  slug: string;
  filepath: string;
  kind: "case" | "flow";
  motion?: string;
  side?: string;
  caseType?: string;
  result?: string;
  keyPatterns?: string[];
  needsReview?: boolean;
  body: string;
};

let _cache: {
  theory: string | null;
  judging: string | null;
  archive: CaseRecord[];
  loadedAt: string;
} | null = null;

function readMdDir(dir: string, kind: "case" | "flow"): CaseRecord[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f.toLowerCase() !== "readme.md")
    .map((filename) => {
      const filepath = path.join(dir, filename);
      const raw = fs.readFileSync(filepath, "utf8");
      const parsed = matter(raw);
      const fm = parsed.data as Record<string, unknown>;
      return {
        slug: String(fm.slug ?? filename.replace(/\.md$/, "")),
        filepath,
        kind: (fm.kind as CaseRecord["kind"]) ?? kind,
        motion: typeof fm.motion === "string" ? fm.motion : undefined,
        side: typeof fm.side === "string" ? fm.side : undefined,
        caseType: typeof fm.case_type === "string" ? fm.case_type : undefined,
        result: typeof fm.result === "string" ? fm.result : undefined,
        keyPatterns: Array.isArray(fm.key_patterns)
          ? (fm.key_patterns as unknown[]).map(String)
          : undefined,
        needsReview: fm.needs_review === true,
        body: parsed.content,
      } satisfies CaseRecord;
    });
}

export function loadTrainingData(): {
  theory: string | null;
  judging: string | null;
  archive: CaseRecord[];
  loadedAt: string;
} {
  if (_cache) return _cache;
  const theory = fs.existsSync(THEORY_PATH)
    ? fs.readFileSync(THEORY_PATH, "utf8")
    : null;
  const judging = fs.existsSync(JUDGING_PATH)
    ? fs.readFileSync(JUDGING_PATH, "utf8")
    : null;
  const cases = readMdDir(CASES_DIR, "case");
  const flows = readMdDir(FLOWS_DIR, "flow");

  // Dedupe by slug — bindfs sometimes leaves orphans in both folders.
  const seen = new Set<string>();
  const archive: CaseRecord[] = [];
  for (const r of [...cases, ...flows]) {
    const key = `${r.kind}:${r.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    archive.push(r);
  }

  _cache = {
    theory,
    judging,
    archive,
    loadedAt: new Date().toISOString(),
  };
  return _cache;
}

export function ensureTheoryOr400(): {
  theory: string;
  archive: CaseRecord[];
} | Response {
  const { theory, archive } = loadTrainingData();
  if (!theory) {
    return new Response(
      JSON.stringify({
        error: "missing_theory",
        message:
          "data/apda-theory.md is missing. Drop the APDA knowledge base file into data/ and restart.",
      }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }
  return { theory, archive };
}

export function caseSummary(): string {
  const { theory, archive } = loadTrainingData();
  const cases = archive.filter((r) => r.kind === "case");
  const flows = archive.filter((r) => r.kind === "flow");
  return [
    theory ? "theory loaded" : "theory MISSING",
    `${cases.length} cases`,
    `${flows.length} flows`,
  ].join(", ");
}
