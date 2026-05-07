"use client";

import { useState } from "react";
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
import {
  SPEECH_ORDER,
  SPEECH_TIME_MIN,
  targetWords,
  type RoundType,
  type SpeechRole,
} from "@/lib/round-types";
import type { CaseStruct } from "@/lib/schemas";

export default function PracticePage() {
  const [motion, setMotion] = useState("");
  const [roundType, setRoundType] = useState<RoundType>("straight-up");
  const [userRole, setUserRole] = useState<SpeechRole>("PMR");
  const [state, setState] = useState<RoundState | null>(null);
  const [streamingRole, setStreamingRole] = useState<SpeechRole | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [userInput, setUserInput] = useState("");
  const [phase, setPhase] = useState<
    "idle" | "ai-leadup" | "user-turn" | "ai-followup" | "done"
  >("idle");
  const [error, setError] = useState<string | null>(null);

  const target = targetWords(userRole);
  const userWords = wordCount(userInput);
  const userMins = (userWords / 180).toFixed(1);

  const start = async () => {
    if (!motion.trim()) return;
    setError(null);
    const fresh = newRoundState(motion.trim(), roundType);
    setState(fresh);
    setPhase("ai-leadup");
    let cur: RoundState = fresh;
    if (userRole !== "PMC") {
      try {
        const res = await fetch("/api/generate-case", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ motion: cur.motion, side: "gov", roundType }),
        });
        const json = await res.json();
        if (res.ok) cur = { ...cur, govCase: json.case as CaseStruct };
      } catch {
        /* PMC will improvise */
      }
    }
    setState(cur);
    const userIdx = SPEECH_ORDER.indexOf(userRole);
    for (let i = 0; i < userIdx; i++) {
      const role = SPEECH_ORDER[i];
      try {
        cur = await streamSpeech(cur, role);
        setState({ ...cur });
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return;
      }
    }
    setPhase("user-turn");
  };

  const streamSpeech = async (
    base: RoundState,
    role: SpeechRole,
  ): Promise<RoundState> => {
    setStreamingRole(role);
    setStreamingText("");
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
    setStreamingRole(null);
    setStreamingText("");
    return {
      ...base,
      speeches: [
        ...base.speeches,
        {
          role,
          text: buf.trim(),
          author: "ai",
          createdAt: new Date().toISOString(),
          words: wordCount(buf),
        },
      ],
      updatedAt: new Date().toISOString(),
    };
  };

  const submitUserSpeech = async () => {
    if (!state) return;
    const text = userInput.trim();
    if (!text) return;
    let cur: RoundState = {
      ...state,
      speeches: [
        ...state.speeches,
        {
          role: userRole,
          text,
          author: "user",
          createdAt: new Date().toISOString(),
          words: wordCount(text),
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    setState(cur);
    setUserInput("");
    setPhase("ai-followup");
    const userIdx = SPEECH_ORDER.indexOf(userRole);
    for (let i = userIdx + 1; i < SPEECH_ORDER.length; i++) {
      const role = SPEECH_ORDER[i];
      try {
        cur = await streamSpeech(cur, role);
        setState({ ...cur });
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        return;
      }
    }
    setPhase("done");
  };

  return (
    <PageShell
      eyebrow="Practice"
      title="Take a role; the AI plays the others"
    >
      {phase === "idle" ? (
        <section className="space-y-6">
          <MotionInput value={motion} onChange={setMotion} />
          <RoundTypeSelector value={roundType} onChange={setRoundType} />
          <fieldset>
            <legend className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
              Your role
            </legend>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {SPEECH_ORDER.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setUserRole(r)}
                  className={
                    "rounded-md px-3 py-2 text-center text-sm transition " +
                    (userRole === r
                      ? "bg-ink-900 text-paper-50 dark:bg-paper-100 dark:text-ink-900"
                      : "border border-ink-200 hover:border-ink-400 dark:border-ink-700 dark:hover:border-ink-500")
                  }
                >
                  <div className="font-medium">{r}</div>
                  <div className="text-[10px] opacity-70">
                    {SPEECH_TIME_MIN[r]} min
                  </div>
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            onClick={start}
            disabled={!motion.trim()}
            className="rounded-md bg-accent-700 px-4 py-2 text-sm font-medium text-paper-50 transition hover:bg-accent-600 disabled:opacity-50 dark:bg-accent-600 dark:hover:bg-accent-500"
          >
            Start practice
          </button>
        </section>
      ) : null}

      {error ? (
        <div className="mt-6 rounded-md border border-accent-200 bg-accent-50 p-3 text-sm text-accent-800 dark:border-accent-700 dark:bg-accent-900/30 dark:text-accent-100">
          {error}
        </div>
      ) : null}

      {state ? (
        <section className="mt-10 space-y-4">
          {state.speeches.map((s) => (
            <SpeechCard
              key={s.role + s.createdAt}
              role={s.role}
              text={s.text}
              author={s.author}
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

          {phase === "user-turn" ? (
            <article className="rounded-lg border-2 border-accent-400 bg-accent-50/40 p-5 dark:border-accent-600 dark:bg-accent-900/10">
              <header className="mb-3 flex items-baseline justify-between gap-3">
                <div>
                  <div className="smallcaps text-[10px] text-accent-600 dark:text-accent-300">
                    Your turn
                  </div>
                  <h3 className="font-serif text-xl">
                    {userRole}
                  </h3>
                </div>
                <div className="text-right text-[11px] text-ink-500 dark:text-ink-400">
                  <div>
                    {userWords} words · {userMins} min
                  </div>
                  <div className="opacity-75">target ~{target} words</div>
                </div>
              </header>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                rows={14}
                placeholder={`Type your ${userRole}. Downstream speeches will engage your specific tags.`}
                className="w-full rounded border border-ink-300 bg-paper-50 p-3 font-serif text-[15px] leading-relaxed shadow-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500 dark:border-ink-700 dark:bg-ink-950"
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={submitUserSpeech}
                  disabled={!userInput.trim()}
                  className="rounded-md bg-accent-700 px-4 py-2 text-sm font-medium text-paper-50 transition hover:bg-accent-600 disabled:opacity-50 dark:bg-accent-600 dark:hover:bg-accent-500"
                >
                  Submit speech
                </button>
              </div>
            </article>
          ) : null}

          {phase === "done" ? (
            <div className="rounded-md border border-ink-200 bg-paper-100 p-4 text-sm dark:border-ink-800 dark:bg-ink-900">
              Practice round complete. Hand it to{" "}
              <Link
                href="/judge"
                className="text-accent-600 underline-offset-2 hover:underline dark:text-accent-300"
              >
                /judge
              </Link>{" "}
              for feedback.
            </div>
          ) : null}
        </section>
      ) : null}
    </PageShell>
  );
}
