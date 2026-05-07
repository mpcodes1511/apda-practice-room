"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MotionInput } from "@/components/MotionInput";
import { RoundTypeSelector } from "@/components/RoundTypeSelector";
import { SpeechCard } from "@/components/SpeechCard";
import { ExportPromptButton } from "@/components/ExportPromptButton";
import { PageShell } from "@/components/PageShell";
import {
  newRoundState,
  wordCount,
  type RoundState,
} from "@/lib/round-state";
import { SPEECH_ORDER, type RoundType, type SpeechRole } from "@/lib/round-types";
import type { CaseStruct } from "@/lib/schemas";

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

export default function RoundPage() {
  const [motion, setMotion] = useState("");
  const [roundType, setRoundType] = useState<RoundType>("straight-up");
  const [state, setState] = useState<RoundState | null>(null);
  const [streamingRole, setStreamingRole] = useState<SpeechRole | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<RoundState[]>([]);
  const [phase, setPhase] = useState<string>("");

  useEffect(() => {
    setHistory(loadRounds());
  }, []);

  const startRound = async () => {
    if (!motion.trim()) return;
    setError(null);
    const fresh = newRoundState(motion.trim(), roundType);
    setState(fresh);
    setPhase("Drafting Gov case…");
    try {
      const res = await fetch("/api/generate-case", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ motion: fresh.motion, side: "gov", roundType }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message ?? `HTTP ${res.status}`);
        setPhase("");
        return;
      }
      const govCase = json.case as CaseStruct;
      const next: RoundState = { ...fresh, govCase };
      setState(next);
      saveRound(next);
      await runFromRole(next, "PMC");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setPhase("");
    }
  };

  const streamSpeech = async (
    base: RoundState,
    role: SpeechRole,
  ): Promise<RoundState> => {
    setStreamingRole(role);
    setStreamingText("");
    setPhase(`Streaming ${role}…`);
    const res = await fetch("/api/generate-speech", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role, state: base }),
    });
    if (!res.ok || !res.body) {
      const text = await res.text();
      throw new Error(text || `HTTP ${res.status}`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      setStreamingText(buf);
    }
    const final = buf.trim();
    setStreamingRole(null);
    setStreamingText("");
    return {
      ...base,
      speeches: [
        ...base.speeches,
        {
          role,
          text: final,
          author: "ai",
          createdAt: new Date().toISOString(),
          words: wordCount(final),
        },
      ],
      updatedAt: new Date().toISOString(),
    };
  };

  const runFromRole = async (start: RoundState, fromRole: SpeechRole) => {
    let cur = start;
    const startIdx = SPEECH_ORDER.indexOf(fromRole);
    for (let i = startIdx; i < SPEECH_ORDER.length; i++) {
      const role = SPEECH_ORDER[i];
      try {
        cur = await streamSpeech(cur, role);
        setState({ ...cur });
        saveRound(cur);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setPhase("");
        return;
      }
    }
    setPhase("Round complete.");
  };

  const rerollRole = async (role: SpeechRole) => {
    if (!state) return;
    const upToRole: RoundState = {
      ...state,
      speeches: state.speeches.filter(
        (s) => SPEECH_ORDER.indexOf(s.role) < SPEECH_ORDER.indexOf(role),
      ),
    };
    setState(upToRole);
    saveRound(upToRole);
    await runFromRole(upToRole, role);
  };

  const downloadMarkdown = () => {
    if (!state) return;
    const md = [
      `# Round: ${state.motion}`,
      `Round type: ${state.roundType}`,
      ``,
      ...state.speeches.map(
        (s) =>
          `## ${s.role} (${s.author === "user" ? "USER" : "AI"}, ${s.words} words)\n\n${s.text}`,
      ),
    ].join("\n\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `round-${state.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isStreaming = streamingRole !== null || phase.includes("Drafting");

  return (
    <PageShell eyebrow="Run" title="A complete six-speech round">
      <section className="space-y-6">
        <MotionInput value={motion} onChange={setMotion} />
        <RoundTypeSelector value={roundType} onChange={setRoundType} />
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={startRound}
            disabled={!motion.trim() || isStreaming}
            className="rounded-md bg-accent-700 px-4 py-2 text-sm font-medium text-paper-50 transition hover:bg-accent-600 disabled:opacity-50 dark:bg-accent-600 dark:hover:bg-accent-500"
          >
            {isStreaming ? phase || "Working…" : "Run the round"}
          </button>
          {state ? (
            <button
              type="button"
              onClick={downloadMarkdown}
              className="rounded-md border border-ink-300 px-4 py-2 text-sm transition hover:border-ink-500 dark:border-ink-700 dark:hover:border-ink-500"
            >
              Download .md
            </button>
          ) : null}
        </div>

        {error ? (
          <div className="rounded-md border border-accent-200 bg-accent-50 p-3 text-sm text-accent-800 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-100">
            {error}
          </div>
        ) : null}
      </section>

      {state ? (
        <section className="mt-12 space-y-4">
          {state.speeches.map((s) => (
            <SpeechCard
              key={s.role + s.createdAt}
              role={s.role}
              text={s.text}
              author={s.author}
              onReroll={() => rerollRole(s.role)}
            >
              <ExportPromptButton
                args={{ task: "speech", role: s.role, state }}
              />
            </SpeechCard>
          ))}
          {streamingRole ? (
            <SpeechCard
              role={streamingRole}
              text={streamingText}
              author="ai"
              streaming
            />
          ) : null}
          {state.speeches.length === 6 && !streamingRole ? (
            <div className="rounded-md border border-ink-200 bg-paper-100 p-4 text-sm dark:border-ink-800 dark:bg-ink-900">
              Round complete. Hand it to{" "}
              <Link
                href="/judge"
                className="text-accent-600 underline-offset-2 hover:underline dark:text-accent-300"
              >
                /judge
              </Link>{" "}
              for an RFD, or download the markdown.
            </div>
          ) : null}
        </section>
      ) : null}

      {!state && history.length > 0 ? (
        <section className="mt-12">
          <h2 className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
            Recent rounds
          </h2>
          <ul className="mt-3 divide-y divide-ink-100 dark:divide-ink-900">
            {history.slice(0, 8).map((r) => (
              <li key={r.id} className="py-2 font-serif text-sm">
                <span className="font-mono text-[11px] text-ink-400">
                  {r.createdAt.slice(0, 10)}
                </span>{" "}
                <span className="ml-1 text-ink-700 dark:text-ink-200">
                  {r.motion}
                </span>{" "}
                <span className="text-xs text-ink-500">
                  · {r.speeches.length}/6
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageShell>
  );
}
