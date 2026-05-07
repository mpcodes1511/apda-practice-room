// Round-robin pool over multiple Gemini API keys.
//
// Why: Gemini's free tier is rate-limited per project per minute and per
// day. A team using this simulator for novice training will burn through
// one key fast. Each team member can mint a separate free key at
// https://aistudio.google.com/app/apikey — the pool gives us N× throughput
// before anyone has to upgrade to a paid project.
//
// Strategy:
//   - Round-robin across available keys (least-used first).
//   - On 429 / RESOURCE_EXHAUSTED, parse the suggested retry delay and
//     cool that key down. Other keys keep working.
//   - On non-rate-limit errors, bubble immediately (don't burn through
//     keys for a malformed prompt).
//
// State is in-process memory. That's fine for `next dev` and good-enough
// for Vercel free tier (each lambda has its own pool — slight wastage but
// acceptable). For high-traffic deploys, swap the in-memory map for KV.

import { GoogleGenerativeAI } from "@google/generative-ai";

export type ApiKeyState = {
  /** Original index in the configured list (1-based for display). */
  index: number;
  /** The actual key string. Never logged in full. */
  key: string;
  /** Wall-clock ms; key is unusable until then. */
  cooldownUntil: number;
  /** Total successful + attempted requests since process start. */
  requests: number;
  /** Total errors since process start. */
  errors: number;
  /** Truncated last error message, for debugging. */
  lastError?: string;
};

let _pool: ApiKeyState[] | null = null;

function loadFromEnv(): ApiKeyState[] {
  const multi = process.env.GEMINI_API_KEYS;
  const single = process.env.GEMINI_API_KEY;
  const raw: string[] = [];
  if (multi) {
    raw.push(
      ...multi
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    );
  }
  if (single && !raw.includes(single.trim())) {
    raw.push(single.trim());
  }
  return raw.map((key, i) => ({
    index: i + 1,
    key,
    cooldownUntil: 0,
    requests: 0,
    errors: 0,
  }));
}

export function pool(): ApiKeyState[] {
  if (!_pool) _pool = loadFromEnv();
  return _pool;
}

export function poolSize(): number {
  return pool().length;
}

/** Pick the best key right now. Returns null only if zero keys configured. */
export function pickKey(): ApiKeyState | null {
  const ks = pool();
  if (ks.length === 0) return null;
  const now = Date.now();
  const ready = ks.filter((k) => k.cooldownUntil <= now);
  if (ready.length > 0) {
    // Round-robin: use the one with fewest requests so far. Ties broken
    // by earliest cooldown (i.e., longest "ready").
    return [...ready].sort(
      (a, b) => a.requests - b.requests || a.cooldownUntil - b.cooldownUntil,
    )[0];
  }
  // Everyone is cooling down — return the soonest-recovering key.
  return [...ks].sort((a, b) => a.cooldownUntil - b.cooldownUntil)[0];
}

/** Mask a key for display — show first 6 + last 4 chars only. */
export function maskKey(key: string): string {
  if (key.length <= 12) return "••••";
  return `${key.slice(0, 6)}…${key.slice(-4)}`;
}

/** Public-safe snapshot of pool state. Never includes the raw key. */
export function poolStatus() {
  const now = Date.now();
  return pool().map((k) => ({
    index: k.index,
    key: maskKey(k.key),
    cooldownRemainingSec: Math.max(0, Math.ceil((k.cooldownUntil - now) / 1000)),
    requests: k.requests,
    errors: k.errors,
    lastError: k.lastError,
  }));
}

function isRateLimited(err: unknown): { isRate: boolean; retryMs: number } {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  const isRate =
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    (lower.includes("rate") && lower.includes("limit"));
  if (!isRate) return { isRate: false, retryMs: 0 };
  // Gemini's error includes "Please retry in 39.5s" or "retry in 60s"
  const m = msg.match(/retry in ([\d.]+)\s*s/i);
  const retryMs = m ? Math.ceil(parseFloat(m[1]) * 1000) + 500 : 60_000;
  return { isRate: true, retryMs };
}

export class NoKeysError extends Error {
  constructor() {
    super(
      "No Gemini API keys configured. Set GEMINI_API_KEY (single) or GEMINI_API_KEYS (comma-separated) in .env.local.",
    );
    this.name = "NoKeysError";
  }
}

export class AllKeysCoolingError extends Error {
  retryAfterSec: number;
  constructor(retryAfterSec: number) {
    super(
      `All Gemini API keys are rate-limited. The next one recovers in ~${retryAfterSec}s. Add another free key to GEMINI_API_KEYS, or use the export-to-Claude button.`,
    );
    this.name = "AllKeysCoolingError";
    this.retryAfterSec = retryAfterSec;
  }
}

/**
 * Execute `op` with a fresh GoogleGenerativeAI client built from a pooled
 * key. Retries on 429s with the next-best key, up to maxAttempts.
 */
export async function withKeyRotation<T>(
  op: (client: GoogleGenerativeAI) => Promise<T>,
  maxAttempts?: number,
): Promise<T> {
  if (poolSize() === 0) throw new NoKeysError();
  const cap = Math.max(maxAttempts ?? poolSize(), 1);
  const tried = new Set<number>();
  let lastErr: unknown;

  for (let attempt = 0; attempt < cap; attempt++) {
    const k = pickKey();
    if (!k) throw new NoKeysError();
    if (tried.has(k.index)) {
      // Loop detected — every available key has been tried this round.
      // Compute remaining cooldown of the soonest-ready key.
      const now = Date.now();
      const soonest = pool().reduce(
        (acc, x) => Math.min(acc, x.cooldownUntil),
        Infinity,
      );
      const sec = Math.max(0, Math.ceil((soonest - now) / 1000));
      throw new AllKeysCoolingError(sec);
    }
    tried.add(k.index);
    try {
      k.requests += 1;
      const client = new GoogleGenerativeAI(k.key);
      return await op(client);
    } catch (err) {
      k.errors += 1;
      const msg = err instanceof Error ? err.message : String(err);
      k.lastError = msg.slice(0, 200);
      const { isRate, retryMs } = isRateLimited(err);
      if (isRate) {
        k.cooldownUntil = Date.now() + retryMs;
        lastErr = err;
        continue; // try the next key
      }
      // Non-rate-limit errors (auth, schema, network) — bubble up.
      throw err;
    }
  }
  if (lastErr) throw lastErr;
  throw new Error("withKeyRotation: exhausted attempts without an error.");
}
