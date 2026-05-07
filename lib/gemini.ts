// Gemini SDK wrapper. SERVER ONLY — never import from client components.
// Routes API calls through the multi-key rotation pool in lib/key-pool.ts.
//
// Default model is gemini-2.5-flash (works on free tier). gemini-2.5-pro
// returns 429 with limit:0 unless billing is enabled on the project. To
// upgrade, set GEMINI_PRO_MODEL=gemini-2.5-pro after enabling billing.

import type {
  EnhancedGenerateContentResponse,
  GenerateContentResult,
  GenerateContentStreamResult,
  Tool,
  ToolConfig,
} from "@google/generative-ai";
import {
  AllKeysCoolingError,
  NoKeysError,
  withKeyRotation,
  poolSize,
} from "./key-pool";

const PRO_MODEL = process.env.GEMINI_PRO_MODEL ?? "gemini-2.5-flash";
const FLASH_MODEL = process.env.GEMINI_FLASH_MODEL ?? "gemini-2.5-flash";

export type GenOpts = {
  systemInstruction?: string;
  tools?: Tool[];
  toolConfig?: ToolConfig;
};

/** Non-streaming generate, with key rotation. */
export async function proGenerate(
  userMessage: string,
  opts: GenOpts = {},
): Promise<GenerateContentResult> {
  return withKeyRotation((client) => {
    const model = client.getGenerativeModel({
      model: PRO_MODEL,
      systemInstruction: opts.systemInstruction,
      tools: opts.tools,
      toolConfig: opts.toolConfig,
    });
    return model.generateContent(userMessage);
  });
}

export async function flashGenerate(
  userMessage: string,
  opts: GenOpts = {},
): Promise<GenerateContentResult> {
  return withKeyRotation((client) => {
    const model = client.getGenerativeModel({
      model: FLASH_MODEL,
      systemInstruction: opts.systemInstruction,
      tools: opts.tools,
      toolConfig: opts.toolConfig,
    });
    return model.generateContent(userMessage);
  });
}

/**
 * Streaming generate. Note: rotation only kicks in if the *initial*
 * request fails. Mid-stream 429s are rare but if they happen they'll
 * surface to the client as a truncated speech.
 */
export async function proGenerateStream(
  userMessage: string,
  opts: GenOpts = {},
): Promise<GenerateContentStreamResult> {
  return withKeyRotation((client) => {
    const model = client.getGenerativeModel({
      model: PRO_MODEL,
      systemInstruction: opts.systemInstruction,
      tools: opts.tools,
      toolConfig: opts.toolConfig,
    });
    return model.generateContentStream(userMessage);
  });
}

/** Convert a Gemini stream into a Web ReadableStream of UTF-8 bytes. */
export function streamToReadable(
  stream: AsyncGenerator<EnhancedGenerateContentResponse>,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const text = chunk.text();
          if (text) controller.enqueue(encoder.encode(text));
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

/** Map any Gemini-related error to a useful HTTP response. */
export function geminiErrorToResponse(err: unknown): Response {
  if (err instanceof NoKeysError) {
    return new Response(
      JSON.stringify({
        error: "no_keys",
        message: err.message,
      }),
      { status: 401, headers: { "content-type": "application/json" } },
    );
  }
  if (err instanceof AllKeysCoolingError) {
    return new Response(
      JSON.stringify({
        error: "all_keys_cooling",
        message: err.message,
        retryAfterSec: err.retryAfterSec,
      }),
      {
        status: 429,
        headers: {
          "content-type": "application/json",
          "retry-after": String(err.retryAfterSec),
        },
      },
    );
  }
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes("api key") || lower.includes("api_key")) {
    return new Response(
      JSON.stringify({
        error: "auth",
        message:
          "A Gemini key is invalid. Check GEMINI_API_KEY / GEMINI_API_KEYS in .env.local.",
      }),
      { status: 401, headers: { "content-type": "application/json" } },
    );
  }
  return new Response(JSON.stringify({ error: "gemini", message: msg }), {
    status: 500,
    headers: { "content-type": "application/json" },
  });
}

export function configuredKeyCount(): number {
  return poolSize();
}

export const MODELS = {
  pro: PRO_MODEL,
  flash: FLASH_MODEL,
};
