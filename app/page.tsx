import Link from "next/link";

const SECTIONS = [
  {
    href: "/case-gen",
    eyebrow: "Build",
    title: "A case from a motion",
    blurb:
      "Three-contention architecture, distinct logical foundations, sharp tags, runnability check. Calibrated to the round type — straight-up, opp-choice, time-space, or counter-cased.",
  },
  {
    href: "/round",
    eyebrow: "Run",
    title: "A complete six-speech round",
    blurb:
      "PMC, LOC, MG, MO, LOR, PMR — each one cited to the conventions in §24–29 of the knowledge base, role-specific behavior enforced, drops flagged, weighing demanded.",
  },
  {
    href: "/practice",
    eyebrow: "Practice",
    title: "Take any role; the AI plays the others",
    blurb:
      "Type your speech in. Downstream speeches engage your specific arguments by tag — so the round actually pressure-tests your analysis instead of generating around you.",
  },
  {
    href: "/judge",
    eyebrow: "Judge",
    title: "Get a reasoned decision",
    blurb:
      "Decisive clashes, named weighing mechanisms, per-speaker speaks on the §4 scale, top-strength/top-improvement notes. Cites arguments by tag, not by speech.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <header className="border-b border-ink-200 pb-10 dark:border-ink-800">
        <div className="smallcaps text-[11px] text-accent-600 dark:text-accent-300">
          APDA Practice Room
        </div>
        <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight">
          A training environment for parliamentary debate.
        </h1>
        <p className="mt-4 max-w-xl font-serif text-[17px] leading-relaxed text-ink-600 dark:text-ink-300">
          Built around the team&rsquo;s knowledge base and case archive — so the
          output sounds like the team, not like a generic chatbot. Generate
          cases. Run rounds. Practice into the wall. Pull a reasoned decision.
        </p>
      </header>

      <section className="mt-12 space-y-10">
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group block border-b border-ink-100 pb-8 transition last:border-0 dark:border-ink-900"
          >
            <div className="smallcaps text-[10px] text-accent-600 transition dark:text-accent-300">
              {s.eyebrow} ·{" "}
              <span className="font-mono text-ink-400 dark:text-ink-500">
                {s.href}
              </span>
            </div>
            <h2 className="mt-1 font-serif text-2xl leading-snug tracking-tight transition group-hover:text-accent-700 dark:group-hover:text-accent-300">
              {s.title}
            </h2>
            <p className="mt-2 max-w-2xl font-serif text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">
              {s.blurb}
            </p>
          </Link>
        ))}
      </section>

      <footer className="mt-16 space-y-3 border-t border-ink-200 pt-6 text-xs text-ink-500 dark:border-ink-800 dark:text-ink-400">
        <p>
          The default model is Gemini Flash (free tier). Add multiple keys to{" "}
          <code className="rounded bg-ink-100 px-1 py-0.5 font-mono text-[10px] dark:bg-ink-900">
            GEMINI_API_KEYS
          </code>{" "}
          in <code className="font-mono">.env.local</code> to round-robin
          across them and avoid hitting per-key limits during a busy practice
          session.
        </p>
        <p>
          Every generation has an Export to Claude button. The exported prompt
          is fully self-contained — bundles theory, archive, and task — and
          pastes into any Claude conversation.
        </p>
        <p>
          Health:{" "}
          <Link
            href="/api/test"
            className="text-accent-600 underline-offset-2 hover:underline dark:text-accent-300"
          >
            /api/test
          </Link>{" "}
          confirms the keys.
        </p>
      </footer>
    </main>
  );
}
