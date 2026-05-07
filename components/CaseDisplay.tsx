"use client";

import type { CaseStruct } from "@/lib/schemas";

export function CaseDisplay({ data }: { data: CaseStruct }) {
  return (
    <article className="space-y-7 font-serif text-[15px] leading-[1.65]">
      <header>
        <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
          Case statement
        </div>
        <p className="mt-1 text-xl leading-snug">{data.case_statement}</p>
        {data.content_warnings && data.content_warnings.length ? (
          <div className="mt-2 text-xs text-accent-700 dark:text-accent-300">
            <span className="smallcaps">content warnings · </span>
            {data.content_warnings.join(", ")}
          </div>
        ) : null}
      </header>

      <Section label="Background">{data.background}</Section>
      <Section label="Organizing structure">
        {data.organizing_structure}
      </Section>

      <section>
        <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
          Contentions
        </div>
        <ol className="mt-2 space-y-3">
          {data.contentions.map((c, i) => (
            <li
              key={i}
              className="rounded-md border border-ink-200 bg-paper-50 p-4 dark:border-ink-800 dark:bg-ink-950"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-accent-600 dark:text-accent-400">
                Contention {i + 1}
              </div>
              <div className="mt-0.5 font-sans text-[14px] font-semibold leading-snug">
                {c.tag}
              </div>
              <Field label="Warrants">
                <ul className="ml-4 list-disc space-y-0.5">
                  {c.warrants.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </Field>
              <Field label="Impact">{c.impact}</Field>
              <Field label="Weighing">{c.weighing}</Field>
              {c.preempts && c.preempts.length ? (
                <Field label="Preempts">
                  <ul className="ml-4 list-disc space-y-0.5">
                    {c.preempts.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </Field>
              ) : null}
              <div className="mt-3 text-[11px] italic text-ink-500">
                Logical foundation · {c.logical_foundation}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
          Runnability check (§10)
        </div>
        <dl className="mt-2 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <Pair label="Status quo" value={data.runnability_check.status_quo ? "yes" : "no"} />
          <Pair label="Tight risk" value={data.runnability_check.tight_risk} />
          <Pair label="Spec risk" value={data.runnability_check.spec_risk} />
          <Pair label="Abuse risk" value={data.runnability_check.abuse_risk} />
        </dl>
        {data.runnability_check.notes ? (
          <p className="mt-2 text-sm italic text-ink-600 dark:text-ink-400">
            {data.runnability_check.notes}
          </p>
        ) : null}
      </section>

      {data.tight_block && data.tight_block.length ? (
        <section>
          <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
            Tight block (§9)
          </div>
          <ul className="mt-2 space-y-2 text-sm">
            {data.tight_block.map((t, i) => (
              <li
                key={i}
                className="rounded border border-ink-200 p-3 dark:border-ink-800"
              >
                <div className="font-medium">{t.argument}</div>
                <div className="mt-1 text-ink-600 dark:text-ink-300">
                  {t.response}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.pattern_audit ? (
        <section className="rounded border border-ink-200 bg-paper-100 p-3 text-[13px] dark:border-ink-800 dark:bg-ink-900">
          <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
            Pattern audit
          </div>
          {data.pattern_audit.mirrored_patterns &&
          data.pattern_audit.mirrored_patterns.length ? (
            <div className="mt-2">
              <div className="text-[11px] text-ink-500">Mirrored from archive</div>
              <ul className="ml-4 list-disc">
                {data.pattern_audit.mirrored_patterns.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {data.pattern_audit.divergences &&
          data.pattern_audit.divergences.length ? (
            <div className="mt-2">
              <div className="text-[11px] text-ink-500">Divergences</div>
              <ul className="ml-4 list-disc">
                {data.pattern_audit.divergences.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
        {label}
      </div>
      <p className="mt-1">{children}</p>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-2">
      <div className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
        {label}
      </div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="smallcaps text-[10px] text-ink-500 dark:text-ink-400">
        {label}
      </dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}
