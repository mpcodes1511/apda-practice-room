"use client";

import type { RfdStruct } from "@/lib/schemas";

export function JudgeFeedback({ rfd }: { rfd: RfdStruct }) {
  return (
    <div className="space-y-8">
      <header className="rounded-md border border-ink-200 bg-paper-50 p-5 dark:border-ink-800 dark:bg-ink-950">
        <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
          Decision
        </div>
        <div className="mt-1 font-serif text-3xl capitalize tracking-tight text-accent-700 dark:text-accent-300">
          {rfd.winner}
        </div>
        <p className="mt-3 font-serif text-[15px] leading-relaxed">
          {rfd.overall_summary}
        </p>
      </header>

      <section>
        <h3 className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
          Decisive clashes
        </h3>
        <ol className="mt-2 space-y-3">
          {rfd.decisive_clashes.map((c, i) => (
            <li
              key={i}
              className="rounded-md border border-ink-200 bg-paper-50 p-4 dark:border-ink-800 dark:bg-ink-950"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-serif text-[15px] font-semibold leading-snug">
                  {c.clash_summary}
                </div>
                <div className="smallcaps text-[10px] text-accent-700 dark:text-accent-300">
                  → {c.who_won}
                </div>
              </div>
              <p className="mt-2 font-serif text-[14px] leading-relaxed text-ink-700 dark:text-ink-200">
                {c.reasoning}
              </p>
              <div className="mt-2 text-[11px] italic text-ink-500">
                Weighing · {c.weighing_mechanism}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="smallcaps text-[11px] text-ink-500 dark:text-ink-400">
          Speaker evaluations
        </h3>
        <div className="mt-2 overflow-x-auto rounded-md border border-ink-200 dark:border-ink-800">
          <table className="w-full text-sm">
            <thead className="bg-paper-100 text-left text-[10px] uppercase tracking-wider text-ink-500 dark:bg-ink-900 dark:text-ink-400">
              <tr>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Speaks</th>
                <th className="px-3 py-2">Rank</th>
                <th className="px-3 py-2">Strength</th>
                <th className="px-3 py-2">Improvement</th>
              </tr>
            </thead>
            <tbody>
              {rfd.speaker_evaluations.map((e) => (
                <tr
                  key={e.role}
                  className="border-t border-ink-100 align-top dark:border-ink-800"
                >
                  <td className="px-3 py-2 font-mono text-[12px] font-semibold">
                    {e.role}
                  </td>
                  <td className="px-3 py-2 font-mono text-[13px]">
                    {e.speaks.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 font-mono text-[13px]">{e.rank}</td>
                  <td className="px-3 py-2 font-serif text-[13px] leading-snug">
                    {e.top_strength}
                  </td>
                  <td className="px-3 py-2 font-serif text-[13px] leading-snug">
                    {e.top_improvement}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-md border border-ink-200 bg-paper-50 p-4 text-sm dark:border-ink-800 dark:bg-ink-950">
        <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
          PMR collapse quality (§29)
        </div>
        <p className="mt-1 font-serif text-[14px] leading-relaxed">
          {rfd.pmr_collapse_quality}
        </p>
        {rfd.tight_call_resolution ? (
          <>
            <div className="mt-3 smallcaps text-[10px] text-ink-500 dark:text-ink-400">
              Tight-call resolution (§33–34)
            </div>
            <p className="mt-1 font-serif text-[14px] leading-relaxed">
              {rfd.tight_call_resolution}
            </p>
          </>
        ) : null}
      </section>
    </div>
  );
}
