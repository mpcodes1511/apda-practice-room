"use client";

import { useEffect, useState } from "react";

type Motion = {
  motion: string;
  prefix: string;
  family: string;
};

export function MotionInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [showLibrary, setShowLibrary] = useState(false);
  const [motions, setMotions] = useState<Motion[] | null>(null);

  useEffect(() => {
    if (showLibrary && !motions) {
      fetch("/api/motions")
        .then((r) => r.json())
        .then((d) => setMotions(d.motions ?? []))
        .catch(() => setMotions([]));
    }
  }, [showLibrary, motions]);

  const wordC = value.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label
          htmlFor="motion"
          className="smallcaps text-[11px] text-ink-500 dark:text-ink-400"
        >
          Motion
        </label>
        <span className="text-[10px] text-ink-400 dark:text-ink-500">
          {wordC} {wordC === 1 ? "word" : "words"}
        </span>
      </div>
      <textarea
        id="motion"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          placeholder ??
          "THBT cosmopolitanism is a more defensible moral framework than nationalism."
        }
        className="block w-full rounded-md border border-ink-300 bg-paper-50 p-3 font-serif text-base leading-snug shadow-sm transition focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500 dark:border-ink-700 dark:bg-ink-950"
        rows={3}
      />
      <button
        type="button"
        onClick={() => setShowLibrary((s) => !s)}
        className="text-[11px] text-ink-500 transition hover:text-accent-700 dark:text-ink-400 dark:hover:text-accent-300"
      >
        {showLibrary ? "← hide motion library" : "browse motion library →"}
      </button>

      {showLibrary && motions ? (
        <ul className="max-h-72 space-y-0.5 overflow-y-auto rounded-md border border-ink-200 bg-paper-100 p-1 text-[12px] dark:border-ink-800 dark:bg-ink-900">
          {motions.map((m) => (
            <li key={m.motion}>
              <button
                type="button"
                onClick={() => {
                  onChange(m.motion);
                  setShowLibrary(false);
                }}
                className="block w-full rounded px-2 py-1.5 text-left font-serif transition hover:bg-paper-50 dark:hover:bg-ink-950"
              >
                <span className="mr-2 font-mono text-[10px] text-accent-600 dark:text-accent-400">
                  {m.prefix}
                </span>
                {m.motion}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
