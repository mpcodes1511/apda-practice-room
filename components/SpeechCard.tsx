"use client";

import { SPEECH_TIME_MIN, targetWords, type SpeechRole } from "@/lib/round-types";

const ROLE_NAMES: Record<SpeechRole, string> = {
  PMC: "Prime Minister's Constructive",
  LOC: "Leader of the Opposition's Constructive",
  MG: "Member of Government",
  MO: "Member of the Opposition",
  LOR: "Leader of the Opposition's Rebuttal",
  PMR: "Prime Minister's Rebuttal",
};

export function SpeechCard({
  role,
  text,
  author,
  streaming,
  onReroll,
  children,
}: {
  role: SpeechRole;
  text: string;
  author: "ai" | "user";
  streaming?: boolean;
  onReroll?: () => void;
  children?: React.ReactNode;
}) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const target = targetWords(role);
  const ratio = Math.min(1, words / target);

  return (
    <article
      className={
        "rounded-lg border bg-paper-50 shadow-sm dark:bg-ink-950 " +
        (streaming
          ? "border-accent-400 dark:border-accent-500"
          : "border-ink-200 dark:border-ink-800")
      }
    >
      <header className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink-100 px-4 py-3 dark:border-ink-900">
        <div className="flex items-baseline gap-3">
          <h3 className="font-mono text-[13px] font-semibold tracking-wider text-ink-900 dark:text-paper-100">
            {role}
          </h3>
          <span className="hidden text-[11px] text-ink-500 sm:inline dark:text-ink-400">
            {ROLE_NAMES[role]}
          </span>
          <span
            className={
              "rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide " +
              (author === "user"
                ? "bg-accent-100 text-accent-800 dark:bg-accent-900/50 dark:text-accent-200"
                : "bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300")
            }
          >
            {author === "user" ? "you" : "AI"}
          </span>
          {streaming ? (
            <span className="text-[10px] text-accent-700 dark:text-accent-300">
              streaming
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
            <span>{words} words</span>
            <div
              aria-label={`${Math.round(ratio * 100)}% of target`}
              className="h-1 w-20 overflow-hidden rounded bg-ink-100 dark:bg-ink-800"
            >
              <div
                className={
                  "h-full " +
                  (ratio < 0.5
                    ? "bg-ink-300 dark:bg-ink-600"
                    : ratio < 0.95
                      ? "bg-accent-400"
                      : "bg-accent-600")
                }
                style={{ width: `${Math.round(ratio * 100)}%` }}
              />
            </div>
            <span className="hidden sm:inline">/ {SPEECH_TIME_MIN[role]}m</span>
          </div>
          {onReroll ? (
            <button
              onClick={onReroll}
              type="button"
              className="text-[11px] text-ink-500 transition hover:text-accent-700 dark:text-ink-400 dark:hover:text-accent-300"
              title="Re-roll this speech (regenerates from this point onward)"
            >
              re-roll
            </button>
          ) : null}
          {children}
        </div>
      </header>
      <div className="whitespace-pre-wrap px-5 py-4 font-serif text-[15px] leading-[1.65]">
        {text || (streaming ? <span className="text-ink-400">…</span> : <em className="text-ink-400">empty</em>)}
      </div>
    </article>
  );
}
