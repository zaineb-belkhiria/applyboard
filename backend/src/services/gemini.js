// ─────────────────────────────────────────────────────────────
// Tiny client for Google's Gemini API (no SDK needed: one fetch).
// The API key stays on the SERVER (.env / Render). The browser never sees it.
// ─────────────────────────────────────────────────────────────

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest"; // alias → always a current Flash model
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-lite-latest"; // lighter, usually less busy
const TIMEOUT_MS = 90000; // a full cover letter (+ the model's "thinking") can take more than 45 s
const RETRY_DELAYS = [1000, 3000]; // wait 1 s, then 3 s before trying again

export class AiError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// "Busy" errors are temporary: worth trying again. A wrong key (400/403) is not.
const isTemporary = (status) => status === 429 || status === 500 || status === 503;

// ONE request to ONE model → { ok, status, text }
async function requestOnce(model, { system, prompt, schema, maxOutputTokens, temperature }) {
  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature,
          maxOutputTokens,
          ...(schema && { responseMimeType: "application/json", responseJsonSchema: schema }),
        },
      }),
    });
  } catch (err) {
    return { ok: false, status: err.name === "TimeoutError" ? 504 : 502 };
  }

  if (!res.ok) {
    console.error(`Gemini error ${res.status} (${model})`, await res.text().catch(() => "")); // details only in the server logs
    return { ok: false, status: res.status };
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  // The model stopped because it ran out of tokens → the answer is cut in the middle: don't use it
  if (candidate?.finishReason === "MAX_TOKENS") {
    console.error(`Gemini answer cut off (MAX_TOKENS, ${model})`);
    return { ok: false, status: 413 };
  }
  const text = candidate?.content?.parts?.map((p) => p.text || "").join("") ?? "";
  return { ok: Boolean(text), status: text ? 200 : 502, text };
}

// Main model with 2 retries, then the fallback model once.
// 8192 tokens: newer models "think" before answering, and the thinking uses the same budget.
async function callGemini({ system, prompt, schema, maxOutputTokens = 8192, temperature = 0.2 }) {
  if (!process.env.GEMINI_API_KEY) throw new AiError("The AI assistant is not configured on this server.", 503);
  const options = { system, prompt, schema, maxOutputTokens, temperature };

  let last = await requestOnce(MODEL, options);
  for (const delay of RETRY_DELAYS) {
    if (last.ok || !isTemporary(last.status)) break;
    await sleep(delay);
    last = await requestOnce(MODEL, options);
  }
  if (!last.ok && isTemporary(last.status) && FALLBACK_MODEL !== MODEL) {
    last = await requestOnce(FALLBACK_MODEL, options);
  }

  if (last.ok) return last.text;
  if (isTemporary(last.status)) throw new AiError("The AI is very busy right now. Wait a minute and try again.", 503);
  if (last.status === 504) throw new AiError("The AI took too long to answer. Try again.", 504);
  if (last.status === 413) throw new AiError("The AI answer was too long and got cut off. Try again.", 502);
  throw new AiError("The AI service returned an error. Try again later.");
}

// → a JavaScript object that follows `schema`
export async function generateJson(options) {
  const text = await callGemini(options);
  try {
    return JSON.parse(text);
  } catch {
    throw new AiError("The AI answer could not be read. Try again.");
  }
}

// → plain text (for the cover letter)
export const generateText = (options) => callGemini({ temperature: 0.6, ...options });