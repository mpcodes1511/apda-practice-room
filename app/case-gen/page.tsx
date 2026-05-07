"use client";

import { useState } from "react";
import { MotionInput } from "@/components/MotionInput";
import { RoundTypeSelector } from "@/components/RoundTypeSelector";
import { CaseDisplay } from "@/components/CaseDisplay";
import { ExportPromptButton } from "@/components/ExportPromptButton";
import { PageShell } from "@/components/PageShell";
import type { RoundType } from "@/lib/round-types";
import type { CaseStruct } from "@/lib/schemas";

export default function CaseGenPage() {
  const [motion, setMotion] = useState("");
  const [roundType, setRoundType] = useState<RoundType>("straight-up");
  const [side, setSide] = useState<"gov" | "opp" | "both">("gov");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CaseStruct | null>(null);
  const [archiveCount, setArchiveCount] = useState<number | null>(null);

  const onGenerate = async () => {
    if (!motion.trim()) return;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/generate-case", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ motion, roundType, side }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message ?? json.error ?? `HTTP ${res.status}`);
        return;
      }
      setData(json.case);
      setArchiveCount(json.archiveCount ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell eyebrow="Build" title="A case from a motion">
      <section className="space-y-6">
        <MotionInput value={motion} onChange={setMotion} />
        <RoundTypeSelector value={roundType} onChange={setRoundType} />

        <fieldset className="space-y-2">
          <legend className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
            Side
          </legend>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { v: "gov", label: "Government" },
                { v: "opp", label: "Opposition" },
                { v: "both", label: "Either (opp-choice)" },
              ] as const
            ).map((s) => (
              <button
                key={s.v}
                type="button"
                onClick={() => setSide(s.v)}
                className={
                  "rounded-md px-3 py-1.5 text-sm font-medium transition " +
                  (side === s.v
                    ? "bg-ink-900 text-paper-50 dark:bg-paper-100 dark:text-ink-900"
                    : "border border-ink-200 text-ink-700 hover:border-ink-400 dark:border-ink-700 dark:text-ink-200 dark:hover:border-ink-500")
                }
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading || !motion.trim()}
            className="rounded-md bg-accent-700 px-4 py-2 text-sm font-medium text-paper-50 transition hover:bg-accent-600 disabled:opacity-50 dark:bg-accent-600 dark:hover:bg-accent-500"
          >
            {loading ? "Drafting…" : "Build the case"}
          </button>
          <ExportPromptButton
            args={{ task: "case-gen", motion, side, roundType }}
          />
          {archiveCount !== null ? (
            <span className="text-xs text-ink-500 dark:text-ink-400">
              few-shot · {archiveCount} archive {archiveCount === 1 ? "entry" : "entries"}
            </span>
          ) : null}
        </div>

        {error ? <ErrorBlock message={error} /> : null}

        {data ? (
          <div className="mt-6 rounded-lg border border-ink-200 bg-paper-100 p-6 dark:border-ink-800 dark:bg-ink-900">
            <CaseDisplay data={data} />
          </div>
        ) : null}
      </section>
    </PageShell>
  );
}

function ErrorBlock({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-accent-200 bg-accent-50 p-3 text-sm text-accent-800 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-100">
      <strong className="font-medium">Something went wrong.</strong>{" "}
      <span className="font-serif">{message}</span>
      <p className="mt-1 text-xs opacity-75">
        If this is a rate limit, hit Export to Claude and run the prompt
        through Claude.ai instead — same content, different model.
      </p>
    </div>
  );
}
