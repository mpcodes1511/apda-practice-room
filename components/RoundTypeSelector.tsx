"use client";

import { ROUND_TYPES, ROUND_TYPE_KEYS, type RoundType } from "@/lib/round-types";

export function RoundTypeSelector({
  value,
  onChange,
}: {
  value: RoundType;
  onChange: (v: RoundType) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
        Round type
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {ROUND_TYPE_KEYS.map((k) => {
          const cfg = ROUND_TYPES[k];
          const selected = value === k;
          return (
            <button
              type="button"
              key={k}
              onClick={() => onChange(k)}
              className={
                "rounded-md border px-3 py-2.5 text-left transition " +
                (selected
                  ? "border-accent-700 bg-accent-50 text-ink-900 dark:border-accent-400 dark:bg-accent-900/30 dark:text-paper-50"
                  : "border-ink-200 hover:border-ink-400 dark:border-ink-700 dark:hover:border-ink-500")
              }
            >
              <div className="text-[13px] font-medium">{cfg.label}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-ink-600 dark:text-ink-400">
                {cfg.description}
              </div>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
