"use client";

import { useState } from "react";

/**
 * Lightweight POO (point of order) flagger. Used during LOR/PMR streaming —
 * the user can flag a chunk they think is a new argument; we ask the model
 * to evaluate.
 *
 * V1: client-side only with a stub API call. Real evaluation can be wired
 * to /api/poo (TODO).
 */
export function PointOfOrderModal({
  onSubmit,
}: {
  onSubmit: (claim: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [claim, setClaim] = useState("");
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-200"
      >
        Call POO
      </button>
      {open ? (
        <div
          role="dialog"
          aria-modal
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-lg rounded-lg bg-white p-5 shadow-xl dark:bg-neutral-900">
            <h2 className="text-base font-semibold">Point of order</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Quote the segment you think is a new argument. The judge AI will
              return: well taken / not well taken / under consideration (per §3
              PPP rules).
            </p>
            <textarea
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              rows={4}
              className="mt-3 w-full rounded border border-neutral-300 p-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
              placeholder="Paste the suspect passage here…"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded px-3 py-1 text-sm text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!claim.trim()}
                onClick={() => {
                  onSubmit(claim);
                  setClaim("");
                  setOpen(false);
                }}
                className="rounded bg-neutral-900 px-3 py-1 text-sm text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
