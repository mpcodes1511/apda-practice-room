import Link from "next/link";

export function PageShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <nav className="mb-10 flex items-center justify-between text-xs">
        <Link
          href="/"
          className="smallcaps text-ink-500 transition hover:text-accent-700 dark:text-ink-400 dark:hover:text-accent-300"
        >
          ← APDA Practice Room
        </Link>
        <Link
          href="/api/test"
          className="font-mono text-[10px] text-ink-400 hover:text-ink-700 dark:text-ink-500 dark:hover:text-ink-200"
        >
          /api/test
        </Link>
      </nav>

      <header className="mb-10 border-b border-ink-200 pb-6 dark:border-ink-800">
        <div className="smallcaps text-[11px] text-accent-600 dark:text-accent-300">
          {eyebrow}
        </div>
        <h1 className="mt-1 font-serif text-3xl leading-tight tracking-tight">
          {title}
        </h1>
      </header>

      {children}
    </main>
  );
}
