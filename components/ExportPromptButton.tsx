"use client";

import { useState } from "react";

export type ExportPromptArgs =
  | {
      task: "case-gen";
      motion: string;
      side: "gov" | "opp" | "both";
      roundType: string;
    }
  | { task: "speech"; role: string; state: unknown }
  | { task: "judge"; state: unknown };

type Status = "idle" | "loading" | "ok" | "err";

export function ExportPromptButton({
  args,
  className,
  label = "Export to Claude",
}: {
  args: ExportPromptArgs;
  className?: string;
  label?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [meta, setMeta] = useState<string>("");

  const onClick = async () => {
    setStatus("loading");
    setMeta("");
    try {
      const res = await fetch("/api/build-prompt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(args),
      });
      if (!res.ok) {
        const text = await res.text();
        setStatus("err");
        setMeta(text.slice(0, 160));
        return;
      }
      const text = await res.text();
      const chars = res.headers.get("x-prompt-chars");
      await navigator.clipboard.writeText(text);
      setStatus("ok");
      setMeta(
        chars
          ? `${(parseInt(chars, 10) / 1000).toFixed(0)}k chars copied — paste into any Claude chat.`
          : "Copied to clipboard.",
      );
      setTimeout(() => setStatus("idle"), 4000);
    } catch (err) {
      setStatus("err");
      setMeta(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        onClick={onClick}
        type="button"
        className={
          className ??
          "inline-flex items-center gap-1.5 rounded-md border border-ink-300 bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 transition hover:border-accent-500 hover:text-accent-700 disabled:opacity-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:border-accent-400 dark:hover:text-accent-300"
        }
        disabled={status === "loading"}
        title="Bundles the full APDA theory, your case archive, and this task into a single self-contained prompt — paste into any Claude conversation. No Project required."
      >
        <span aria-hidden className="text-[10px]">↗</span>
        {status === "loading"
          ? "Bundling…"
          : status === "ok"
            ? "Copied"
            : status === "err"
              ? "Failed"
              : label}
      </button>
      {meta ? (
        <span
          className={
            "text-[10px] " +
            (status === "err"
              ? "text-red-600 dark:text-red-400"
              : "text-ink-500 dark:text-ink-400")
          }
        >
          {meta}
        </span>
      ) : null}
    </span>
  );
}
