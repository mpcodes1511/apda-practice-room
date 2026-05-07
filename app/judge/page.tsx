"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { JudgeFeedback } from "@/components/JudgeFeedback";
import { ExportPromptButton } from "@/components/ExportPromptButton";
import { PageShell } from "@/components/PageShell";
import type { RoundState } from "@/lib/round-state";
import type { RfdStruct } from "@/lib/schemas";

const STORAGE_KEY = "apda-rounds";

function loadRounds(): RoundState[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as RoundState[];
  } catch {
    return [];
  }
}

function saveRound(state: RoundState) {
  if (typeof window === "undefined") return;
  const all = loadRounds();
  const idx = all.findIndex((r) => r.id === state.id);
  if (idx >= 0) all[idx] = state;
  else all.unshift(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 50)));
}

export default function JudgePage() {
  const [rounds, setRounds] = useState<RoundState[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rfd, setRfd] = useState<RfdStruct | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const all = loadRounds();
    setRounds(all);
    if (all.length > 0) setSelectedId(all[0].id);
  }, []);

  const selected = rounds.find((r) => r.id === selectedId) ?? null;

  const judgeIt = async () => {
    if (!selected) return;
    setLoading(true);
    setError(null);
    setRfd(selected.rfd ?? null);
    try {
      const res = await fetch("/api/judge-round", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(selected),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message ?? json.error ?? `HTTP ${res.status}`);
        return;
      }
      const newRfd = json.rfd as RfdStruct;
      setRfd(newRfd);
      const updated = { ...selected, rfd: newRfd };
      saveRound(updated);
      setRounds((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell eyebrow="Judge" title="Get a reasoned decision">
      {rounds.length === 0 ? (
        <div className="rounded-md border border-ink-200 bg-paper-100 p-5 text-sm font-serif leading-relaxed dark:border-ink-800 dark:bg-ink-900">
          Nothing in localStorage yet. Generate a round in{" "}
          <Link
            href="/round"
            className="text-accent-600 underline-offset-2 hover:underline dark:text-accent-300"
          >
            /round
          </Link>{" "}
          or finish a session in{" "}
          <Link
            href="/practice"
            className="text-accent-600 underline-offset-2 hover:underline dark:text-accent-300"
          >
            /practice
          </Link>
          , then come back here for feedback.
        </div>
      ) : null}

      {rounds.length > 0 ? (
        <section className="space-y-4">
          <label className="block">
            <span className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
              Select a round
            </span>
            <select
              value={selectedId ?? ""}
              onChange={(e) => {
                setSelectedId(e.target.value);
                const r = rounds.find((x) => x.id === e.target.value);
                setRfd(r?.rfd ?? null);
                setError(null);
              }}
              className="mt-2 w-full rounded-md border border-ink-300 bg-paper-50 px-3 py-2 text-sm font-serif dark:border-ink-700 dark:bg-ink-950"
            >
              {rounds.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.createdAt.slice(0, 16)} · {r.roundType} ·{" "}
                  {r.motion.slice(0, 60)}
                  {r.motion.length > 60 ? "…" : ""} ({r.speeches.length}/6)
                </option>
              ))}
            </select>
          </label>

          {selected && selected.speeches.length < 6 ? (
            <div className="rounded-md border border-accent-200 bg-accent-50 p-3 text-xs text-accent-800 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-100">
              This round only has {selected.speeches.length}/6 speeches. Judging
              waits for a complete flow.
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={judgeIt}
              disabled={loading || !selected || selected.speeches.length < 6}
              className="rounded-md bg-accent-700 px-4 py-2 text-sm font-medium text-paper-50 transition hover:bg-accent-600 disabled:opacity-50 dark:bg-accent-600 dark:hover:bg-accent-500"
            >
              {loading ? "Reading the flow…" : "Judge this round"}
            </button>
            {selected ? (
              <ExportPromptButton args={{ task: "judge", state: selected }} />
            ) : null}
          </div>
        </section>
      ) : null}

      {error ? (
        <div className="mt-6 rounded-md border border-accent-200 bg-accent-50 p-3 text-sm text-accent-800 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-100">
          {error}
        </div>
      ) : null}

      {rfd ? (
        <section className="mt-10 rounded-lg border border-ink-200 bg-paper-100 p-6 dark:border-ink-800 dark:bg-ink-900">
          <JudgeFeedback rfd={rfd} />
        </section>
      ) : null}
    </PageShell>
  );
}
